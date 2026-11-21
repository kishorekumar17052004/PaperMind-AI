import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config/env.js';
import { generateStorageKey } from '../services/storage.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../', config.uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const key = generateStorageKey(file.originalname);
    cb(null, key);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (ext !== '.pdf' || mime !== 'application/pdf') {
    const error = new Error('Only PDF files are supported');
    error.code = 'INVALID_FILE_TYPE';
    error.statusCode = 415;
    return cb(error, false);
  }

  cb(null, true);
}

export const uploadPdf = multer({
  storage,
  limits: {
    fileSize: config.maxPdfSizeMb * 1024 * 1024,
  },
  fileFilter,
}).single('file');
