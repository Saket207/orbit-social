import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDemo } from './demo/seed.js';

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;

// Stop straight away if a required setting is missing.
if (!MONGO_URI || !JWT_SECRET) {
  console.error('MONGO_URI and JWT_SECRET must be set. See .env.example.');
  process.exit(1);
}

try {
  await connectDB(MONGO_URI);
  // The app works without the samples, so a problem here must not stop it.
  await seedDemo().catch((err) => console.error('Could not add the demo content:', err.message));
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
} catch (err) {
  console.error('Could not start the server:', err.message);
  process.exit(1);
}
