import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import VerificationPin from '../models/VerificationPin.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'nutralife-super-secret-key-12345';

const DIET_PROFILES = {
  balanced: { calorieGoal: 2000, proteinGoal: 130, carbsGoal: 220, fatsGoal: 65, fiberGoal: 30, label: 'Balanced Nutrition' },
  keto: { calorieGoal: 1800, proteinGoal: 140, carbsGoal: 30, fatsGoal: 128, fiberGoal: 25, label: 'High Protein / Keto' },
  vegan: { calorieGoal: 1900, proteinGoal: 100, carbsGoal: 280, fatsGoal: 50, fiberGoal: 40, label: 'Vegan / Plant-Based' }
};

// Register
router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please provide name, email, and password.' });
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const defaultProfile = DIET_PROFILES.balanced;

    const user = new User({
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      password: hashedPassword,
      active_profile: 'balanced',
      calorie_goal: defaultProfile.calorieGoal,
      protein_goal: defaultProfile.proteinGoal,
      carbs_goal: defaultProfile.carbsGoal,
      fats_goal: defaultProfile.fatsGoal,
      fiber_goal: defaultProfile.fiberGoal,
      water_goal: 2500 // default water goal
    });

    await user.save();

    // Generate token
    const token = jwt.sign({ id: user.id, email: email.toLowerCase() }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        activeProfile: user.active_profile,
        calorieGoal: user.calorie_goal,
        proteinGoal: user.protein_goal,
        carbsGoal: user.carbs_goal,
        fatsGoal: user.fats_goal,
        fiberGoal: user.fiber_goal,
        waterGoal: user.water_goal
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        activeProfile: user.active_profile,
        calorieGoal: user.calorie_goal,
        proteinGoal: user.protein_goal,
        carbsGoal: user.carbs_goal,
        fatsGoal: user.fats_goal,
        fiberGoal: user.fiber_goal,
        waterGoal: user.water_goal
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// Get current user details from Token
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      activeProfile: user.active_profile,
      calorieGoal: user.calorie_goal,
      proteinGoal: user.protein_goal,
      carbsGoal: user.carbs_goal,
      fatsGoal: user.fats_goal,
      fiberGoal: user.fiber_goal,
      waterGoal: user.water_goal
    });
  } catch (error) {
    console.error('Fetch me error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Update Diet Plan Profile
router.put('/profile/plan', authMiddleware, async (req, res) => {
  const { profileKey } = req.body;
  if (!DIET_PROFILES[profileKey]) {
    return res.status(400).json({ error: 'Invalid profile plan key.' });
  }

  try {
    const profile = DIET_PROFILES[profileKey];
    await User.findByIdAndUpdate(
      req.user.id,
      {
        active_profile: profileKey,
        calorie_goal: profile.calorieGoal,
        protein_goal: profile.proteinGoal,
        carbs_goal: profile.carbsGoal,
        fats_goal: profile.fatsGoal,
        fiber_goal: profile.fiberGoal
      }
    );

    res.json({
      message: 'Profile plan updated successfully',
      activeProfile: profileKey,
      calorieGoal: profile.calorieGoal,
      proteinGoal: profile.proteinGoal,
      carbsGoal: profile.carbsGoal,
      fatsGoal: profile.fatsGoal,
      fiberGoal: profile.fiberGoal
    });
  } catch (error) {
    console.error('Update profile plan error:', error);
    res.status(500).json({ error: 'Failed to update profile plan.' });
  }
});

// Password recovery - Forgot password
router.post('/forgot', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Please provide email address.' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: 'No account found with that email address.' });
    }

    const pin = '7492'; // Simulated PIN
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins expiry

    // Delete existing pins for this email if any
    await VerificationPin.deleteMany({ email: email.toLowerCase() });
    
    // Save new pin
    const newPin = new VerificationPin({
      email: email.toLowerCase(),
      pin,
      expires_at: expiresAt
    });
    await newPin.save();

    res.json({ message: 'Verification code generated.', simulatedPin: pin });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to request recovery PIN.' });
  }
});

// Verify recovery PIN
router.post('/verify-pin', async (req, res) => {
  const { email, pin } = req.body;
  if (!email || !pin) {
    return res.status(400).json({ error: 'Please enter both email and PIN code.' });
  }

  try {
    const record = await VerificationPin.findOne({
      email: email.toLowerCase(),
      pin
    });

    if (!record) {
      return res.status(400).json({ error: 'Incorrect recovery PIN.' });
    }

    if (Date.now() > record.expires_at) {
      return res.status(400).json({ error: 'Verification PIN has expired.' });
    }

    res.json({ message: 'PIN code verified successfully.' });
  } catch (error) {
    console.error('Verify PIN error:', error);
    res.status(500).json({ error: 'Failed to verify PIN.' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  const { email, pin, password } = req.body;
  if (!email || !pin || !password) {
    return res.status(400).json({ error: 'Missing required parameters.' });
  }

  try {
    const record = await VerificationPin.findOne({
      email: email.toLowerCase(),
      pin
    });

    if (!record || Date.now() > record.expires_at) {
      return res.status(400).json({ error: 'Invalid or expired recovery session.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.findOneAndUpdate({ email: email.toLowerCase() }, { password: hashedPassword });
    await VerificationPin.deleteMany({ email: email.toLowerCase() });

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

export default router;
