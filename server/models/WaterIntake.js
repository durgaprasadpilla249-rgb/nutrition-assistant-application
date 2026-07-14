import mongoose from 'mongoose';

const WaterIntakeSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  amount: { type: Number, default: 0 },
  streak: { type: Number, default: 0 }
});

WaterIntakeSchema.index({ user_id: 1, date: 1 }, { unique: true });

WaterIntakeSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

WaterIntakeSchema.set('toJSON', { virtuals: true });
WaterIntakeSchema.set('toObject', { virtuals: true });

export default mongoose.model('WaterIntake', WaterIntakeSchema);
