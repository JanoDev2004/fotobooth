import multer from 'multer';

// Use memory storage so we can validate and stream directly to Cloudinary without saving temp files to disk
const storage = multer.memoryStorage();

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif'
];

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

export const uploadPhoto = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024 // 15 MB limit for high-resolution photo strips
  },
  fileFilter
});
