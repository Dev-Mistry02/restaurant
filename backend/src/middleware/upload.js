const multer = require('multer');

const storage = multer.memoryStorage();
const mb = Number(process.env.MAX_UPLOAD_SIZE_MB || 5);
module.exports = multer({
  storage,
  limits: { fileSize: mb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files are allowed'));
    cb(null, true);
  }
});
