import express from 'express';
import dotenv from 'dotenv';
import bugRoutes from './routes/bugRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// ⚠️ Make sure the prefix is exactly '/api/bugs'
app.use('/api/bugs', bugRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});