import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'db.json');

export const ensureDbFile = async () => {
  const exists = await fs.pathExists(dbPath);
  if (!exists) {
    await fs.writeJson(dbPath, { users: [] }, { spaces: 2 });
  }
};

export const uniqueEmailMiddleware = async (req, res, next) => {
  try {
    await ensureDbFile();
    const db = await fs.readJson(dbPath);
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const exists = db.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    next();
  } catch (err) {
    return res.status(500).json({ error: 'Server error while validating email' });
  }
};