const { query } = require('../config/database');

const getTodaySteps = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT * FROM daily_steps WHERE user_id = $1 AND date = CURRENT_DATE',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      const inserted = await query(
        'INSERT INTO daily_steps (user_id, date) VALUES ($1, CURRENT_DATE) RETURNING *',
        [req.user.id]
      );
      return res.json(inserted.rows[0]);
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

const updateTodaySteps = async (req, res, next) => {
  try {
    const { steps, calories_burned, distance_km, active_minutes } = req.body;

    const result = await query(
      `INSERT INTO daily_steps (user_id, date, steps, calories_burned, distance_km, active_minutes)
       VALUES ($1, CURRENT_DATE, $2, $3, $4, $5)
       ON CONFLICT (user_id, date)
       DO UPDATE SET
         steps = EXCLUDED.steps,
         calories_burned = EXCLUDED.calories_burned,
         distance_km = EXCLUDED.distance_km,
         active_minutes = EXCLUDED.active_minutes
       RETURNING *`,
      [req.user.id, steps || 0, calories_burned || 0, distance_km || 0, active_minutes || 0]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

const getWeeklySummary = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT
         date,
         steps,
         calories_burned,
         distance_km,
         active_minutes,
         TO_CHAR(date, 'Dy') AS day_name
       FROM daily_steps
       WHERE user_id = $1
         AND date >= CURRENT_DATE - INTERVAL '6 days'
       ORDER BY date ASC`,
      [req.user.id]
    );

    const days = result.rows;
    const totalSteps = days.reduce((sum, d) => sum + (d.steps || 0), 0);
    const totalCalories = days.reduce((sum, d) => sum + (d.calories_burned || 0), 0);
    const totalDistance = days.reduce((sum, d) => sum + parseFloat(d.distance_km || 0), 0);
    const activeDays = days.filter((d) => d.steps > 0).length;

    res.json({
      days,
      summary: {
        total_steps: totalSteps,
        avg_steps: days.length > 0 ? Math.round(totalSteps / 7) : 0,
        total_calories: totalCalories,
        total_distance_km: Math.round(totalDistance * 10) / 10,
        active_days: activeDays,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTodaySteps, updateTodaySteps, getWeeklySummary };
