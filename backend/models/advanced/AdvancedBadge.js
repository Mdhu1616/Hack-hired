import mongoose from 'mongoose';

const advancedBadgeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  badgeType: String,
  awardedAt: { type: Date, default: Date.now }
});

export default mongoose.model('AdvancedBadge', advancedBadgeSchema);
