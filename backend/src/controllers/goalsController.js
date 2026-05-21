const { query } = require('../config/database');

const getGoals = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM goals WHERE user_id = $1',
      [req.user.id]
    );
    res.json(result.rows[0] || {});
  } catch (err) {
    next(err);
  }
};

const updateGoals = async (req, res, next) => {
  try {
    const { weight_kg, daily_calories, daily_steps, activity_hours } = req.body;

    const result = await query(
      `INSERT INTO goals (user_id, weight_kg, daily_calories, daily_steps, activity_hours)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id)
       DO UPDATE SET
         weight_kg = EXCLUDED.weight_kg,
         daily_calories = EXCLUDED.daily_calories,
         daily_steps = EXCLUDED.daily_steps,
         activity_hours = EXCLUDED.activity_hours,
         updated_at = NOW()
       RETURNING *`,
      [req.user.id, weight_kg || null, daily_calories || 2000, daily_steps || 10000, activity_hours || 1.0]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getGoals, updateGoals };
