import mongoose from 'mongoose';

const advancedFeedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resultId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdvancedResult', required: true },
  communicationScore: Number,
  clarityScore: Number,
  knowledgeDepthScore: Number,
  improvementSuggestions: String,
  modelAnswers: String
});

export default mongoose.model('AdvancedFeedback', advancedFeedbackSchema);
