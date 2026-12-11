const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { seedIfEmpty } = require('./src/seed/seedData');

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await connectDB();
    await seedIfEmpty();
    app.listen(PORT, () => {
      console.log(`WMS Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start WMS Backend server:', error.message);
    process.exit(1);
  }
}

startServer();
