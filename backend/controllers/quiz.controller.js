/**
 * Quiz Controller
 * Handles all quiz-related API endpoints
 */

import Quiz from "../models/quiz.model.js";
import QuizAttempt from "../models/QuizAttempt.js";

/**
 * Get all available topics
 * GET /api/quiz/topics
 */
export const getTopics = async (req, res) => {
  try {
    const topics = await Quiz.distinct("topic");
    res.status(200).json({
      success: true,
      message: "Topics fetched successfully",
      topics: topics.sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching topics",
      error: error.message
    });
  }
};

/**
 * Get questions for a specific topic
 * GET /api/quiz/questions?topic=JavaScript&limit=10
 */
export const getQuestions = async (req, res) => {
  try {
    const { topic, limit = 10 } = req.query;

    if (!topic) {
      return res.status(400).json({ success: false, message: "Topic parameter is required" });
    }

    // Sample random questions for this attempt
    const sampleSize = Math.min(parseInt(limit), 50);
    const pipeline = [
      { $match: { topic } },
      { $sample: { size: sampleSize } }
    ];

    const sampled = await Quiz.aggregate(pipeline);

    if (!sampled || sampled.length === 0) {
      return res.status(404).json({ success: false, message: `No questions found for topic: ${topic}` });
    }

    // Create attempt document storing correct answers server-side
    const attemptDoc = {
      topic,
      questions: sampled.map(q => ({
        questionId: q._id,
        correctAnswer: q.correctAnswer,
        options: q.options,
        questionText: q.question
      })),
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 30) // 30 minutes expiry
    };

    const createdAttempt = await QuizAttempt.create(attemptDoc);

    // Prepare response questions (omit correctAnswer & explanation)
    const responseQuestions = sampled.map(q => ({
      _id: q._id,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty
    }));

    res.status(200).json({ success: true, message: "Questions fetched", attemptId: createdAttempt._id, questions: responseQuestions });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching questions", error: error.message });
  }
};

/**
 * Submit quiz answers and calculate score
 * POST /api/quiz/submit
 * Body: { topic, answers: [{ questionId, userAnswer }] }
 */
export const submitQuiz = async (req, res) => {
  try {
    const { attemptId, answers } = req.body;

    if (!attemptId || !answers || answers.length === 0) {
      return res.status(400).json({ success: false, message: "attemptId and answers are required" });
    }

    const attempt = await QuizAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: "Attempt not found" });
    }

    if (attempt.submitted) {
      return res.status(400).json({ success: false, message: "Attempt already submitted" });
    }

    // Map stored answers for quick lookup
    const answerMap = {};
    attempt.questions.forEach(q => {
      answerMap[q.questionId.toString()] = q.correctAnswer;
    });

    let correctCount = 0;
    const detailedResults = [];

    answers.forEach(a => {
      const qid = a.questionId;
      const stored = answerMap[qid];
      if (stored === undefined) return;
      const isCorrect = a.userAnswer === stored;
      if (isCorrect) correctCount++;
      detailedResults.push({ questionId: qid, userAnswer: a.userAnswer, correctAnswer: stored, isCorrect });
    });

    const total = answers.length;
    const percentage = Math.round((correctCount / total) * 100);

    attempt.submitted = true;
    attempt.score = percentage;
    await attempt.save();

    res.status(200).json({
      success: true,
      message: "Quiz submitted successfully",
      result: {
        topic: attempt.topic,
        totalQuestions: total,
        correctAnswers: correctCount,
        wrongAnswers: total - correctCount,
        percentage,
        grade: percentage >= 80 ? 'A' : (percentage >= 60 ? 'B' : (percentage >= 40 ? 'C' : 'F')),
        timestamp: new Date()
      },
      detailedResults
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error submitting quiz", error: error.message });
  }
};

/**
 * Get course recommendations based on performance
 * POST /api/quiz/recommend
 * Body: { topic, percentage, difficulty }
 */
export const getRecommendations = async (req, res) => {
  try {
    const { topic, percentage, difficulty } = req.body;

    if (!topic || percentage === undefined) {
      return res.status(400).json({
        success: false,
        message: "Topic and percentage are required"
      });
    }

    // Course recommendations based on performance
    const recommendations = {
      JavaScript: {
        Beginner: [
          { title: "JavaScript Basics", url: "https://www.youtube.com/results?search_query=javascript+basics" },
          { title: "MDN Web Docs - JavaScript", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/" }
        ],
        Intermediate: [
          { title: "JavaScript ES6+", url: "https://www.youtube.com/results?search_query=javascript+es6" },
          { title: "Async/Await & Promises", url: "https://www.youtube.com/results?search_query=javascript+promises+async+await" }
        ],
        Advanced: [
          { title: "Advanced JavaScript Patterns", url: "https://www.youtube.com/results?search_query=javascript+design+patterns" },
          { title: "JavaScript Performance", url: "https://www.youtube.com/results?search_query=javascript+performance+optimization" }
        ]
      },
      React: {
        Beginner: [
          { title: "React Basics", url: "https://www.youtube.com/results?search_query=react+basics+tutorial" },
          { title: "React Official Docs", url: "https://react.dev" }
        ],
        Intermediate: [
          { title: "React Hooks", url: "https://www.youtube.com/results?search_query=react+hooks+tutorial" },
          { title: "State Management", url: "https://www.youtube.com/results?search_query=react+state+management" }
        ],
        Advanced: [
          { title: "React Performance", url: "https://www.youtube.com/results?search_query=react+performance+optimization" },
          { title: "Advanced React Patterns", url: "https://www.youtube.com/results?search_query=react+design+patterns" }
        ]
      },
      Python: {
        Beginner: [
          { title: "Python Basics", url: "https://www.youtube.com/results?search_query=python+basics+tutorial" },
          { title: "Python Official Docs", url: "https://docs.python.org/" }
        ],
        Intermediate: [
          { title: "OOP in Python", url: "https://www.youtube.com/results?search_query=python+oop+tutorial" },
          { title: "Python Web Development", url: "https://www.youtube.com/results?search_query=python+django+flask" }
        ],
        Advanced: [
          { title: "Python Performance", url: "https://www.youtube.com/results?search_query=python+performance+optimization" },
          { title: "Advanced Python Concepts", url: "https://www.youtube.com/results?search_query=python+metaclasses+decorators" }
        ]
      }
    };

    const topicRecommendations = recommendations[topic] || {
      Beginner: [{ title: `Learn ${topic}`, url: `https://www.youtube.com/results?search_query=${topic}+tutorial` }],
      Intermediate: [{ title: `Advanced ${topic}`, url: `https://www.youtube.com/results?search_query=${topic}+advanced` }],
      Advanced: [{ title: `Master ${topic}`, url: `https://www.youtube.com/results?search_query=${topic}+expert` }]
    };

    // Determine difficulty level based on percentage
    let level = 'Beginner';
    if (percentage >= 80) level = 'Advanced';
    else if (percentage >= 60) level = 'Intermediate';

    res.status(200).json({
      success: true,
      message: "Recommendations generated",
      recommendations: {
        topic,
        yourPercentage: percentage,
        level,
        courses: topicRecommendations[level] || topicRecommendations.Beginner
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error generating recommendations",
      error: error.message
    });
  }
};

/**
 * Get quiz statistics
 * GET /api/quiz/stats?topic=JavaScript
 */
export const getStats = async (req, res) => {
  try {
    const { topic } = req.query;

    const query = topic ? { topic } : {};
    const stats = await Quiz.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$topic",
          total: { $sum: 1 },
          byDifficulty: {
            $push: {
              difficulty: "$difficulty",
              count: 1
            }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      message: "Statistics fetched successfully",
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching statistics",
      error: error.message
    });
  }
};
