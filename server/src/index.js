import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import recipeRoutes from './routes/recipes.js';
import { basicAuth } from './middleware/auth.js'; //so users can only access their own recipes
import { CATEGORIES } from './categories.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => { //health-check to verify the server is running and healthy
  res.json({ status: 'ok' });
});

app.get('/api/categories', (req, res) => {
  res.json(CATEGORIES);
});

app.use('/api/auth', authRoutes);
app.use('/api/recipes', basicAuth, recipeRoutes); 

app.listen(PORT, () => { //start server
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
