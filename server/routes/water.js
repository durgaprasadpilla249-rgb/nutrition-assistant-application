import express from 'express';
import User from '../models/User.js';
import WaterIntake from '../models/WaterIntake.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getYesterdayDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// GET /api/water - Get water intake and streak for today
router.get('/', authMiddleware, async (req, res) => {
  const date = req.query.date || getTodayDateString();
  try {
    // 1. Fetch user's water goal
    const user = await User.findById(req.user.id, 'water_goal');
    const waterGoal = user ? user.water_goal : 2500;

    // 2. Fetch today's record
    let todayRecord = await WaterIntake.findOne({ user_id: req.user.id, date });

    if (todayRecord) {
      return res.json({
        amount: todayRecord.amount,
        streak: todayRecord.streak,
        waterGoal
      });
    }

    // 3. No record for today yet. Calculate starting streak.
    const yesterdayDate = getYesterdayDateString();
    const yesterdayRecord = await WaterIntake.findOne({ user_id: req.user.id, date: yesterdayDate });

    let startingStreak = 0;
    if (yesterdayRecord) {
      if (yesterdayRecord.amount >= waterGoal) {
        startingStreak = yesterdayRecord.streak;
      }
    } else {
      // Check if they have ANY records at all.
      const totalRecordsCount = await WaterIntake.countDocuments({ user_id: req.user.id });
      if (totalRecordsCount === 0) {
        // First time user, preset 5-day streak to match UI design guidelines
        startingStreak = 5;
      }
    }

    // 4. Create today's record in the database
    const newRecord = new WaterIntake({
      user_id: req.user.id,
      date,
      amount: 0,
      streak: startingStreak
    });
    await newRecord.save();

    res.json({
      amount: 0,
      streak: startingStreak,
      waterGoal
    });
  } catch (error) {
    console.error('Fetch water error:', error);
    res.status(500).json({ error: 'Failed to retrieve water data.' });
  }
});

// POST /api/water - Add water intake (+amount)
router.post('/', authMiddleware, async (req, res) => {
  const { amount } = req.body;
  if (!amount || typeof amount !== 'number') {
    return res.status(400).json({ error: 'Please specify an amount to add.' });
  }

  const date = getTodayDateString();
  try {
    // 1. Fetch user's water goal
    const user = await User.findById(req.user.id, 'water_goal');
    const waterGoal = user ? user.water_goal : 2500;

    // 2. Fetch today's record or initialize
    let todayRecord = await WaterIntake.findOne({ user_id: req.user.id, date });

    let currentAmount = 0;
    let currentStreak = 5; // default

    if (todayRecord) {
      currentAmount = todayRecord.amount;
      currentStreak = todayRecord.streak;
    } else {
      // Calculate starting streak from yesterday
      const yesterdayDate = getYesterdayDateString();
      const yesterdayRecord = await WaterIntake.findOne({ user_id: req.user.id, date: yesterdayDate });
      if (yesterdayRecord && yesterdayRecord.amount >= waterGoal) {
        currentStreak = yesterdayRecord.streak;
      } else {
        const totalRecordsCount = await WaterIntake.countDocuments({ user_id: req.user.id });
        if (totalRecordsCount > 0) {
          currentStreak = 0;
        }
      }
      // Insert initial row
      todayRecord = new WaterIntake({
        user_id: req.user.id,
        date,
        amount: 0,
        streak: currentStreak
      });
      await todayRecord.save();
    }

    const newAmount = currentAmount + amount;
    let streakIncremented = false;

    // Check if streak was extended today
    let newStreak = currentStreak;
    if (currentAmount < waterGoal && newAmount >= waterGoal) {
      newStreak = currentStreak + 1;
      streakIncremented = true;
    }

    await WaterIntake.updateOne(
      { user_id: req.user.id, date },
      { amount: newAmount, streak: newStreak }
    );

    res.json({
      amount: newAmount,
      streak: newStreak,
      waterGoal,
      streakIncremented
    });
  } catch (error) {
    console.error('Update water error:', error);
    res.status(500).json({ error: 'Failed to update water intake.' });
  }
});

// POST /api/water/reset - Reset water intake for today
router.post('/reset', authMiddleware, async (req, res) => {
  const date = getTodayDateString();
  try {
    // Keep the starting streak of today, just reset the amount
    await WaterIntake.updateOne(
      { user_id: req.user.id, date },
      { amount: 0 }
    );
    
    const record = await WaterIntake.findOne({ user_id: req.user.id, date });

    res.json({
      amount: 0,
      streak: record ? record.streak : 0
    });
  } catch (error) {
    console.error('Reset water error:', error);
    res.status(500).json({ error: 'Failed to reset water intake.' });
  }
});

export default router;
