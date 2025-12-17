import mongoose from 'mongoose';

const advancedResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  language: { type: String, required: true },
  level: { type: String, required: true },
  score: { type: Number, required: true },
  weakAreas: [String],
  feedback: String,
  completedAt: { type: Date, default: Date.now }
});

export default mongoose.model('AdvancedResult', advancedResultSchema);
