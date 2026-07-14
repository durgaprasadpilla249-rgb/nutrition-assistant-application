import express from 'express';
import DailyLog from '../models/DailyLog.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Get today's YYYY-MM-DD string
const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// GET /api/logs - Fetch all logged foods for a specific date (default: today)
router.get('/', authMiddleware, async (req, res) => {
  const date = req.query.date || getTodayDateString();
  try {
    const logs = await DailyLog.find({ user_id: req.user.id, date }).sort({ _id: -1 });
    res.json(logs);
  } catch (error) {
    console.error('Fetch logs error:', error);
    res.status(500).json({ error: 'Failed to retrieve logs.' });
  }
});

// POST /api/logs - Log a single food item
router.post('/', authMiddleware, async (req, res) => {
  const { id, name, meal, calories, protein, carbs, fats, fiber, timestamp, date } = req.body;
  if (!name || !meal || calories === undefined) {
    return res.status(400).json({ error: 'Missing required food parameters.' });
  }

  const logId = id || `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const logDate = date || getTodayDateString();
  const logTime = timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  try {
    const newLog = new DailyLog({
      _id: logId,
      user_id: req.user.id,
      name,
      meal,
      calories: parseInt(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fats: parseFloat(fats) || 0,
      fiber: parseFloat(fiber) || 0,
      timestamp: logTime,
      date: logDate
    });

    await newLog.save();
    res.status(201).json(newLog);
  } catch (error) {
    console.error('Create log error:', error);
    res.status(500).json({ error: 'Failed to log food.' });
  }
});

// POST /api/logs/bulk - Log multiple food items
router.post('/bulk', authMiddleware, async (req, res) => {
  const { items } = req.body; // Expects an array of log objects
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'Items must be an array.' });
  }

  const logDate = req.body.date || getTodayDateString();
  try {
    const inserted = [];
    for (const item of items) {
      const logId = item.id || `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const logTime = item.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const newLog = new DailyLog({
        _id: logId,
        user_id: req.user.id,
        name: item.name,
        meal: item.meal,
        calories: parseInt(item.calories) || 0,
        protein: parseFloat(item.protein) || 0,
        carbs: parseFloat(item.carbs) || 0,
        fats: parseFloat(item.fats) || 0,
        fiber: parseFloat(item.fiber) || 0,
        timestamp: logTime,
        date: logDate
      });

      await newLog.save();
      inserted.push(newLog);
    }
    res.status(201).json({ message: `Successfully logged ${inserted.length} items.`, items: inserted });
  } catch (error) {
    console.error('Bulk log error:', error);
    res.status(500).json({ error: 'Failed to bulk log foods.' });
  }
});

// DELETE /api/logs/:id - Delete a logged food item
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await DailyLog.deleteOne({ _id: id, user_id: req.user.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Log entry not found or unauthorized.' });
    }

    res.json({ message: 'Log entry deleted successfully.', id });
  } catch (error) {
    console.error('Delete log error:', error);
    res.status(500).json({ error: 'Failed to delete log entry.' });
  }
});

export default router;
