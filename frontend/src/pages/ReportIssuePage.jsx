import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ImagePlus, Send, Trash2 } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import { ISSUE_CATEGORIES } from '../constants/issues';
import './Dashboard.css';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function ReportIssuePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: ISSUE_CATEGORIES[0],
    location: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please upload a JPEG, PNG, WebP, or GIF image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image size must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 5) {
      setError('Issue title must be at least 5 characters.');
      return;
    }
    if (form.location.trim().length < 3) {
      setError('Please provide a clear location or landmark (at least 3 characters).');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('category', form.category);
      payload.append('location', form.location.trim());
      payload.append('description', form.description.trim());
      if (imageFile) {
        payload.append('image', imageFile);
      }

      const { data } = await api.post('/issues', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate(`/issues/${data.issue._id}`, {
        state: { justCreated: true },
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit civic issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      title="Report a Civic Issue"
      subtitle="Provide accurate details and photo evidence so city crews can resolve it promptly."
    >
      <div className="report-layout">
        <section className="card report-form-card">
          {error ? (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="issue-title" className="form-label">
                Issue title <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <span id="title-hint" className="form-hint">
                Short summary (5–120 characters), e.g., &ldquo;Deep pothole near Elm St crossing&rdquo;.
              </span>
              <input
                id="issue-title"
                name="title"
                type="text"
                className="form-control"
                aria-describedby="title-hint"
                required
                minLength={5}
                maxLength={120}
                value={form.title}
                onChange={handleFieldChange}
                placeholder="Summarize the civic problem"
              />
            </div>

            <div className="report-form-row">
              <div className="form-group">
                <label htmlFor="issue-category" className="form-label">
                  Category <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <select
                  id="issue-category"
                  name="category"
                  className="form-control"
                  value={form.category}
                  onChange={handleFieldChange}
                  required
                >
                  {ISSUE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="issue-location" className="form-label">
                  Location / Landmark <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="issue-location"
                  name="location"
                  type="text"
                  className="form-control"
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.location}
                  onChange={handleFieldChange}
                  placeholder="Street, intersection, or ward"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="issue-description" className="form-label">
                Detailed description <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <span id="desc-hint" className="form-hint">
                Describe severity, safety risk, or how long the issue has persisted (10–2000 characters).
              </span>
              <textarea
                id="issue-description"
                name="description"
                className="form-control"
                aria-describedby="desc-hint"
                required
                minLength={10}
                maxLength={2000}
                value={form.description}
                onChange={handleFieldChange}
                placeholder="Explain what needs attention..."
              />
            </div>

            <div className="form-group">
              <span className="form-label">Photo evidence (optional, max 5 MB)</span>

              {!previewUrl ? (
                <div className="upload-dropzone">
                  <label htmlFor="issue-image" className="upload-dropzone__label">
                    <ImagePlus size={28} color="#1d6feb" aria-hidden="true" />
                    <span className="upload-dropzone__title">Click to upload an issue photo</span>
                    <span className="upload-dropzone__sub">JPEG, PNG, WebP, or GIF up to 5 MB</span>
                  </label>
                  <input
                    id="issue-image"
                    name="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="visually-hidden"
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="upload-preview">
                  <img src={previewUrl} alt="Selected issue preview" />
                  <div className="upload-preview__bar">
                    <span>{imageFile?.name}</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={clearImage}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Send size={18} aria-hidden="true" />
              <span>{submitting ? 'Submitting complaint...' : 'Submit Complaint'}</span>
            </button>
          </form>
        </section>

        <aside className="card report-tips-card">
          <h2>Tips for faster resolution</h2>
          <ul className="report-tips-list">
            <li>Include nearby cross streets, house numbers, or transit stops in Location.</li>
            <li>Upload a well-lit photo showing the surrounding area for context.</li>
            <li>Select the closest category so the right municipal department receives it.</li>
            <li>Mention urgent hazards like exposed wiring, deep road collapses, or heavy flooding.</li>
          </ul>
        </aside>
      </div>
    </Layout>
  );
}
