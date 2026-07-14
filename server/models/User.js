import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  phone: { type: String, default: '' },
  password: { type: String, required: true },
  active_profile: { type: String, default: 'balanced' },
  calorie_goal: { type: Number, default: 2000 },
  protein_goal: { type: Number, default: 130 },
  carbs_goal: { type: Number, default: 220 },
  fats_goal: { type: Number, default: 65 },
  fiber_goal: { type: Number, default: 30 },
  water_goal: { type: Number, default: 2500 }
});

UserSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

UserSchema.set('toJSON', { virtuals: true });
UserSchema.set('toObject', { virtuals: true });

export default mongoose.model('User', UserSchema);
