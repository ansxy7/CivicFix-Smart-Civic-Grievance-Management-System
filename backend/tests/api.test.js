const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const { Issue } = require('../src/models/Issue');
const { uploadsDir } = require('../src/middleware/uploadMiddleware');

// Minimal valid 1x1 PNG buffer for multipart upload testing
const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

const createdUploadFiles = [];

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'civicfix_test_jwt_secret_key';
  const uri = process.env.TEST_MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('TEST_MONGODB_URI or MONGODB_URI must be set to run integration tests.');
  }
  await mongoose.connect(uri);
  await User.deleteMany({});
  await Issue.deleteMany({});
}, 20000);

afterAll(async () => {
  for (const imageUrl of createdUploadFiles) {
    const filePath = path.join(uploadsDir, path.basename(imageUrl));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  await Issue.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
}, 20000);

describe('CivicFix REST API Integration Tests', () => {
  let citizenToken = '';
  let otherCitizenToken = '';
  let adminToken = '';
  let createdIssueId = '';

  test('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  test('POST /api/auth/register creates citizen, hashes password, and ignores client role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alex Citizen',
      email: 'alex@example.com',
      password: 'password123',
      locality: 'Ward 5',
      role: 'admin', // Attempt privilege escalation — must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('alex@example.com');
    expect(res.body.user.role).toBe('citizen');
    expect(res.body.user.password).toBeUndefined();

    citizenToken = res.body.token;
  });

  test('POST /api/auth/register rejects duplicate email with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alex Duplicate',
      email: 'alex@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(409);
  });

  test('POST /api/auth/login validates credentials and returns JWT', async () => {
    const badRes = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'wrongpassword',
    });
    expect(badRes.status).toBe(401);

    const okRes = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'password123',
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.token).toBeTruthy();
    expect(okRes.body.user.email).toBe('alex@example.com');
  });

  test('GET /api/auth/me requires valid JWT', async () => {
    const unauthRes = await request(app).get('/api/auth/me');
    expect(unauthRes.status).toBe(401);

    const authRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(authRes.status).toBe(200);
    expect(authRes.body.user.email).toBe('alex@example.com');
  });

  test('POST /api/issues creates issue with uploaded PNG image and initial statusHistory', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Large pothole outside Central Library')
      .field('category', 'Pothole')
      .field('location', '42 Oak Avenue, Ward 5')
      .field('description', 'Deep pothole near the crosswalk causing vehicles to swerve abruptly.')
      .attach('image', SAMPLE_PNG_BUFFER, {
        filename: 'pothole.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(201);
    expect(res.body.issue.status).toBe('Pending');
    expect(res.body.issue.imageUrl).toMatch(/^\/uploads\/issue-.*\.png$/);
    expect(res.body.issue.statusHistory).toHaveLength(1);
    expect(res.body.issue.statusHistory[0].status).toBe('Pending');

    createdIssueId = res.body.issue._id;
    createdUploadFiles.push(res.body.issue.imageUrl);

    // Verify uploaded file is served statically
    const imgRes = await request(app).get(res.body.issue.imageUrl);
    expect(imgRes.status).toBe(200);
  });

  test('POST /api/issues rejects non-image file uploads', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Broken streetlight on Pine Rd')
      .field('category', 'Broken Streetlight')
      .field('location', 'Pine Rd & 2nd')
      .field('description', 'Streetlight has been flickering and completely dark since Monday.')
      .attach('image', Buffer.from('not an image'), {
        filename: 'malicious.txt',
        contentType: 'text/plain',
      });

    expect(res.status).toBe(400);
  });

  test('GET /api/issues/my returns citizen issues and stats', async () => {
    const res = await request(app)
      .get('/api/issues/my')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.status).toBe(200);
    expect(res.body.issues).toHaveLength(1);
    expect(res.body.stats).toEqual({
      total: 1,
      pending: 1,
      inProgress: 0,
      resolved: 0,
    });
  });

  test('Role-based authorization protects /api/issues and /api/issues/:id', async () => {
    // Register a second citizen
    const secondRes = await request(app).post('/api/auth/register').send({
      name: 'Sam Neighbor',
      email: 'sam@example.com',
      password: 'password123',
    });
    otherCitizenToken = secondRes.body.token;

    // Second citizen cannot view Alex's complaint
    const forbiddenDetail = await request(app)
      .get(`/api/issues/${createdIssueId}`)
      .set('Authorization', `Bearer ${otherCitizenToken}`);
    expect(forbiddenDetail.status).toBe(403);

    // Citizen cannot access admin list or update status
    const forbiddenAdminList = await request(app)
      .get('/api/issues')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(forbiddenAdminList.status).toBe(403);

    const forbiddenPatch = await request(app)
      .patch(`/api/issues/${createdIssueId}/status`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ status: 'Resolved' });
    expect(forbiddenPatch.status).toBe(403);
  });

  test('Admin can list, filter, inspect, and update issue status with history timeline', async () => {
    await User.create({
      name: 'City Admin',
      email: 'admin@civicfix.test',
      password: 'adminpassword123',
      role: 'admin',
      locality: 'City Hall',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@civicfix.test',
      password: 'adminpassword123',
    });
    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.token;

    // Filter by category & status
    const filterRes = await request(app)
      .get('/api/issues?category=Pothole&status=Pending')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.issues).toHaveLength(1);
    expect(filterRes.body.stats.total).toBe(1);

    // Update status to In Progress
    const progressRes = await request(app)
      .patch(`/api/issues/${createdIssueId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'In Progress',
        note: 'Road repair team dispatched to 42 Oak Avenue.',
      });
    expect(progressRes.status).toBe(200);
    expect(progressRes.body.issue.status).toBe('In Progress');
    expect(progressRes.body.issue.statusHistory).toHaveLength(2);

    // Update status to Resolved
    const resolvedRes = await request(app)
      .patch(`/api/issues/${createdIssueId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Resolved',
        note: 'Asphalt patch completed and inspected.',
      });
    expect(resolvedRes.status).toBe(200);
    expect(resolvedRes.body.issue.status).toBe('Resolved');
    expect(resolvedRes.body.issue.statusHistory).toHaveLength(3);

    // Verify citizen sees updated timeline & resolved stat
    const myRes = await request(app)
      .get('/api/issues/my')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(myRes.status).toBe(200);
    expect(myRes.body.stats).toEqual({
      total: 1,
      pending: 0,
      inProgress: 0,
      resolved: 1,
    });
  });
});
