import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema({
  topic: { type: String, required: true, index: true },
  questions: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
      correctAnswer: { type: Number, required: true },
      options: [{ type: String }],
      questionText: { type: String }
    }
  ],
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date },
  submitted: { type: Boolean, default: false },
  score: { type: Number }
}, { timestamps: true });

export default mongoose.model('QuizAttempt', attemptSchema);
