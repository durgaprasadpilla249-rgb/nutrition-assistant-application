import mongoose from 'mongoose';

const DailyLogSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  meal: { type: String, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fats: { type: Number, required: true },
  fiber: { type: Number, default: 0 },
  timestamp: { type: String, required: true },
  date: { type: String, required: true }
});

DailyLogSchema.virtual('id').get(function() {
  return this._id;
});

DailyLogSchema.set('toJSON', { virtuals: true });
DailyLogSchema.set('toObject', { virtuals: true });

export default mongoose.model('DailyLog', DailyLogSchema);
