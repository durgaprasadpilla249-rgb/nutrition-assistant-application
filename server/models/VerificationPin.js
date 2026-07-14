import mongoose from 'mongoose';

const VerificationPinSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true },
  pin: { type: String, required: true },
  expires_at: { type: Number, required: true }
});

VerificationPinSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

VerificationPinSchema.set('toJSON', { virtuals: true });
VerificationPinSchema.set('toObject', { virtuals: true });

export default mongoose.model('VerificationPin', VerificationPinSchema);
