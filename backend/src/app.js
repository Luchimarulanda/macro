require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { runMigrations } = require('./db/migrations');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const goalsRoutes = require('./routes/goals');
const stepsRoutes = require('./routes/steps');
const recommendationsRoutes = require('./routes/recommendations');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/steps', stepsRoutes);
app.use('/api/recommendations', recommendationsRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await runMigrations();
    app.listen(PORT, () => {
      console.log(`Macros & Pasos API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
