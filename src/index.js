import express from 'express';
import dotenv from 'dotenv';
import usersRouter from './routes/users.routes.js';

dotenv.config();

const app = express();
app.use(express.json());

// Routes
app.use('/users', usersRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});