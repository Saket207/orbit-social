import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;

// Stop straight away if a required setting is missing.
if (!MONGO_URI || !JWT_SECRET) {
  console.error('MONGO_URI and JWT_SECRET must be set. See .env.example.');
  process.exit(1);
}

try {
  await connectDB(MONGO_URI);
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
} catch (err) {
  console.error('Could not start the server:', err.message);
  process.exit(1);
}
