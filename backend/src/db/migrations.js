const { query } = require('../config/database');

const runMigrations = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      age INTEGER,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS goals (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      weight_kg DECIMAL(5,2),
      daily_calories INTEGER DEFAULT 2000,
      daily_steps INTEGER DEFAULT 10000,
      activity_hours DECIMAL(4,2) DEFAULT 1.0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id)
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS daily_steps (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      steps INTEGER DEFAULT 0,
      calories_burned INTEGER DEFAULT 0,
      distance_km DECIMAL(6,3) DEFAULT 0,
      active_minutes INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, date)
    );
  `);

  console.log('Migrations completed successfully');
};

module.exports = { runMigrations };
