import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const JSON_STORE_PATH = path.resolve(__dirname, '../../data/employees.json');

let storageMode = 'json-fallback';

export function getStorageMode() {
  return storageMode;
}

async function ensureJsonStoreReady() {
  const dir = path.dirname(JSON_STORE_PATH);
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(JSON_STORE_PATH);
  } catch {
    await fs.writeFile(JSON_STORE_PATH, JSON.stringify([], null, 2), 'utf8');
  }
}

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/workforce_hr_pro';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500,
    });
    storageMode = 'mongodb';
    console.log(`[DB] Connected to MongoDB at ${mongoUri}`);
  } catch (error) {
    storageMode = 'json-fallback';
    await ensureJsonStoreReady();
    console.warn(
      `[DB] MongoDB unavailable (${error.message}). Activated persistent JSON store at ${JSON_STORE_PATH}`
    );
  }

  return storageMode;
}
