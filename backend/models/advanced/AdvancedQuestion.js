import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: String,
  expected: String
});

const advancedQuestionSchema = new mongoose.Schema({
  type: { type: String, enum: ['mcq', 'coding'], required: true },
  language: { type: String },
  level: { type: String, enum: ['basic', 'intermediate', 'advanced'], required: true },
  topic: { type: String },
  question: { type: String, required: true },
  options: [String], // For MCQ
  answer: String, // For MCQ
  testCases: [testCaseSchema], // For coding
  source: String // e.g., PlacementPreparation.io, GeeksforGeeks
});

export default mongoose.model('AdvancedQuestion', advancedQuestionSchema);
