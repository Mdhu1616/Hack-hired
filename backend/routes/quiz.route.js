/**
 * Quiz Routes
 */

import express from "express";
import {
  getTopics,
  getQuestions,
  submitQuiz,
  getRecommendations,
  getStats
} from "../controllers/quiz.controller.js";

const router = express.Router();

// Public routes
router.get("/topics", getTopics);
router.get("/questions", getQuestions);
router.get("/stats", getStats);
router.post("/submit", submitQuiz);
router.post("/recommend", getRecommendations);

export default router;
