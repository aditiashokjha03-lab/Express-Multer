import { Router } from 'express';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import cloudinary from '../config/cloudinary.config.js';
import { uploadMiddleware } from '../middleware/upload.middleware.js';
import { uniqueEmailMiddleware, ensureDbFile } from '../middleware/uniqueEmail.middleware.js';

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'db.json');

// 🔁 Step 3: Helper to upload buffer to Cloudinary
const uploadBufferToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'masai-signups', resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    ).end(buffer);
  });

// Signup route
router.post('/signup', uploadMiddleware, uniqueEmailMiddleware, async (req, res) => {
  try {
    await ensureDbFile();
    const db = await fs.readJson(dbPath);

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }

    // Upload image to Cloudinary
    const result = await uploadBufferToCloudinary(req.file.buffer);
    const secureUrl = result.secure_url;

    const newUser = {
      id: uuidv4(),
      name,
      email,
      password, // ⚠️ In real apps, hash this!
      profilePic: secureUrl,
    };

    db.users.push(newUser);
    await fs.writeJson(dbPath, db, { spaces: 2 });

    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        profilePic: newUser.profilePic,
      },
    });
  } catch (err) {
    // 🚨 Step 4: Error logging
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;