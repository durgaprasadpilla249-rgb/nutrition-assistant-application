import mongoose from 'mongoose';

const MealPlanSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan_key: { type: String, required: true },
  day: { type: String, required: true },
  breakfast: { type: String, default: '' },
  lunch: { type: String, default: '' },
  dinner: { type: String, default: '' },
  snacks: { type: String, default: '' }
});

MealPlanSchema.index({ user_id: 1, plan_key: 1, day: 1 }, { unique: true });

MealPlanSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

MealPlanSchema.set('toJSON', { virtuals: true });
MealPlanSchema.set('toObject', { virtuals: true });

export default mongoose.model('MealPlan', MealPlanSchema);
