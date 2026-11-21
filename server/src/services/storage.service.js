import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { config } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUploadDir = path.resolve(__dirname, '../../', config.uploadDir);

// Ensure upload directory exists
if (!fs.existsSync(baseUploadDir)) {
  fs.mkdirSync(baseUploadDir, { recursive: true });
}

export function generateStorageKey(originalFilename = 'document.pdf') {
  const ext = path.extname(originalFilename).toLowerCase() || '.pdf';
  const uniqueId = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();
  return `${timestamp}_${uniqueId}${ext}`;
}

export function getFilePath(storageKey) {
  // Prevent directory traversal attacks
  const safeKey = path.basename(storageKey);
  return path.join(baseUploadDir, safeKey);
}

export async function deleteFile(storageKey) {
  try {
    const filePath = getFilePath(storageKey);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`[Storage] Failed to delete file ${storageKey}:`, error.message);
    return false;
  }
}

export function fileExists(storageKey) {
  const filePath = getFilePath(storageKey);
  return fs.existsSync(filePath);
}
