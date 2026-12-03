const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { Readable } = require('stream');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Files are parsed into memory by multer, then uploaded to Cloudinary manually.
// This avoids the multer-storage-cloudinary package, which only supports the
// old Cloudinary v1 SDK and conflicts with cloudinary@^2.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files are allowed'));
    cb(null, true);
  }
});

// Uploads a single in-memory buffer to Cloudinary and resolves with the secure URL.
function uploadBufferToCloudinary(buffer, folder = 'greencart/products') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, transformation: [{ width: 1000, height: 1000, crop: 'limit' }] },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    Readable.from(buffer).pipe(uploadStream);
  });
}

// Express middleware: uploads req.file and/or req.files (from multer memoryStorage)
// to Cloudinary, then rewrites them to carry a `.path` (secure URL) so the rest of
// the app can keep reading `req.file.path` / `req.files[i].path` exactly as before.
function processCloudinaryUpload(folder) {
  return async (req, res, next) => {
    try {
      if (req.file) {
        req.file.path = await uploadBufferToCloudinary(req.file.buffer, folder);
      }
      if (req.files && req.files.length) {
        const urls = await Promise.all(req.files.map((f) => uploadBufferToCloudinary(f.buffer, folder)));
        req.files.forEach((f, i) => { f.path = urls[i]; });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { cloudinary, upload, processCloudinaryUpload };
