import multer from 'multer';

// Keeps the file in memory, because it goes to MongoDB and not to disk.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
}).single('image');
