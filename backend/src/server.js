require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`CivicFix backend server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start CivicFix backend:', error.message);
    process.exit(1);
  }
};

startServer();
