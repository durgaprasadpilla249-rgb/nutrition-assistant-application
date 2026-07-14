import express from 'express';
import MealPlan from '../models/MealPlan.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

const PRESET_PLANS = {
  balanced: {
    name: 'Balanced Nutrition',
    Mon: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Banana (Medium)' },
    Tue: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'White Rice (Cooked)', Snacks: 'Apple (Medium)' },
    Wed: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'White Rice (Cooked)', Dinner: 'Grilled Chicken Breast', Snacks: 'Banana (Medium)' },
    Fri: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Sweet Potato (Baked)', Snacks: 'Apple (Medium)' },
    Sat: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Grilled Chicken Breast', Dinner: 'Sweet Potato (Baked)', Snacks: 'Almonds (Handful)' },
    Sun: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Greek Yogurt (Plain, 2%)' }
  },
  keto: {
    name: 'High Protein / Keto',
    Mon: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Almonds (Handful)' },
    Tue: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Grilled Chicken Breast', Snacks: 'Avocado (Whole)' },
    Wed: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Steamed Broccoli', Snacks: 'Avocado (Whole)' },
    Fri: { Breakfast: 'Greek Yogurt (Plain, 2%)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' },
    Sat: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Grilled Chicken Breast', Dinner: 'Salmon Fillet (Baked)', Snacks: 'Avocado (Whole)' },
    Sun: { Breakfast: 'Scrambled Eggs (2 large)', Lunch: 'Salmon Fillet (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Almonds (Handful)' }
  },
  plantBased: {
    name: 'Vegan / Plant-Based',
    Mon: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' },
    Tue: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Apple (Medium)' },
    Wed: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Avocado (Whole)', Snacks: 'Almonds (Handful)' },
    Thu: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' },
    Fri: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Apple (Medium)' },
    Sat: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'White Rice (Cooked)', Dinner: 'Avocado (Whole)', Snacks: 'Almonds (Handful)' },
    Sun: { Breakfast: 'Oatmeal (Cooked)', Lunch: 'Sweet Potato (Baked)', Dinner: 'Steamed Broccoli', Snacks: 'Banana (Medium)' }
  }
};

// GET /api/planner?planKey=balanced - Fetch weekly meal plan
router.get('/', authMiddleware, async (req, res) => {
  const planKey = req.query.planKey || 'balanced';
  if (!PRESET_PLANS[planKey]) {
    return res.status(400).json({ error: 'Invalid plan key' });
  }

  try {
    // 1. Fetch from DB
    let rows = await MealPlan.find({ user_id: req.user.id, plan_key: planKey });

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // 2. If plan doesn't exist for this user in DB, seed it
    if (rows.length === 0) {
      const presetPlan = PRESET_PLANS[planKey];
      for (const day of days) {
        const mealData = presetPlan[day];
        const newPlan = new MealPlan({
          user_id: req.user.id,
          plan_key: planKey,
          day,
          breakfast: mealData.Breakfast || '',
          lunch: mealData.Lunch || '',
          dinner: mealData.Dinner || '',
          snacks: mealData.Snacks || ''
        });
        await newPlan.save();
      }

      // Re-fetch
      rows = await MealPlan.find({ user_id: req.user.id, plan_key: planKey });
    }

    // 3. Construct response object matching frontend format
    const responsePlan = { name: PRESET_PLANS[planKey].name };
    rows.forEach(r => {
      responsePlan[r.day] = {
        Breakfast: r.breakfast,
        Lunch: r.lunch,
        Dinner: r.dinner,
        Snacks: r.snacks
      };
    });

    res.json(responsePlan);
  } catch (error) {
    console.error('Fetch planner error:', error);
    res.status(500).json({ error: 'Failed to retrieve planner.' });
  }
});

// PUT /api/planner - Reschedule/Edit cell
router.put('/', authMiddleware, async (req, res) => {
  const { planKey, day, meal, foodName } = req.body;
  if (!planKey || !day || !meal) {
    return res.status(400).json({ error: 'Missing required parameters.' });
  }

  const validMeals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
  if (!validMeals.includes(meal)) {
    return res.status(400).json({ error: 'Invalid meal category.' });
  }

  const dbField = meal.toLowerCase(); // Map Breakfast -> breakfast, etc.

  try {
    // 1. Ensure user's plan is seeded in DB
    const existing = await MealPlan.findOne({ user_id: req.user.id, plan_key: planKey, day });

    if (!existing) {
      // Seed first
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const presetPlan = PRESET_PLANS[planKey];
      for (const d of days) {
        const mealData = presetPlan[d];
        const newPlan = new MealPlan({
          user_id: req.user.id,
          plan_key: planKey,
          day: d,
          breakfast: mealData.Breakfast || '',
          lunch: mealData.Lunch || '',
          dinner: mealData.Dinner || '',
          snacks: mealData.Snacks || ''
        });
        await newPlan.save();
      }
    }

    // 2. Perform the update
    await MealPlan.updateOne(
      { user_id: req.user.id, plan_key: planKey, day },
      { [dbField]: foodName }
    );

    res.json({ message: 'Planner updated successfully.' });
  } catch (error) {
    console.error('Update planner error:', error);
    res.status(500).json({ error: 'Failed to update planner.' });
  }
});

export default router;
