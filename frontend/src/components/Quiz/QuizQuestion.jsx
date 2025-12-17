import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const QUIZ_API_END_POINT = "http://localhost:5001/api/v1/quiz";

export default function QuizQuestion() {
  const { topic } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${QUIZ_API_END_POINT}/questions?topic=${topic}&limit=10`
        );
        if (response.data.success) {
          setQuestions(response.data.questions);
          if (response.data.attemptId) setAttemptId(response.data.attemptId);
          const initialAnswers = {};
          response.data.questions.forEach((q) => {
            initialAnswers[q._id] = null;
          });
          setAnswers(initialAnswers);
        }
      } catch (err) {
        setError("Failed to load questions");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [topic]);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const handleAnswerSelect = (optionIndex) => {
    setAnswers({
      ...answers,
      [currentQuestion._id]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      const submissionData = questions.map((q) => ({
        questionId: q._id,
        userAnswer: answers[q._id]
      }));

      const response = await axios.post(
        `${QUIZ_API_END_POINT}/submit`,
        {
          attemptId: attemptId,
          answers: submissionData
        }
      );

      if (response.data.success) {
        // Navigate to results page with data
        navigate("/quiz/results", { 
          state: { 
            result: response.data.result,
            detailedResults: response.data.detailedResults,
            topic
          }
        });
      }
    } catch (err) {
      setError("Failed to submit quiz");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center pt-20">
        <div className="text-center">
          <svg
            className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.581 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <p className="text-gray-300 text-lg">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center pt-20">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate("/quiz")}
            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg"
          >
            Back to Topics
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-10">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header with Topic and Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-white">{topic}</h1>
            <span className="text-gray-400">
              Question {currentQuestionIndex + 1}/{questions.length}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-600 to-pink-600 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur border border-gray-700 rounded-xl p-8 shadow-2xl mb-8">
          {/* Question Text */}
          <h2 className="text-2xl font-bold text-white mb-8">
            {currentQuestion.question}
          </h2>

          {/* Difficulty Badge */}
          <div className="mb-6">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentQuestion.difficulty === "Beginner"
                  ? "bg-green-500 bg-opacity-20 text-green-300"
                  : currentQuestion.difficulty === "Intermediate"
                  ? "bg-yellow-500 bg-opacity-20 text-yellow-300"
                  : "bg-red-500 bg-opacity-20 text-red-300"
              }`}
            >
              {currentQuestion.difficulty}
            </span>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full p-4 text-left rounded-lg font-medium transition-all ${
                  answers[currentQuestion._id] === index
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                    : "bg-gray-700 text-gray-200 hover:bg-gray-600"
                }`}
              >
                <div className="flex items-center">
                  <span className="w-8 h-8 rounded-full border-2 border-current mr-3 flex items-center justify-center text-sm font-bold">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4 justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className={`px-6 py-2 rounded-lg font-bold transition-all ${
              currentQuestionIndex === 0
                ? "bg-gray-700 text-gray-500 cursor-not-allowed opacity-50"
                : "bg-gray-700 text-white hover:bg-gray-600"
            }`}
          >
            ← Previous
          </button>

          <div className="flex gap-4">
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-gray-700 text-white hover:bg-gray-600 rounded-lg font-bold transition-all"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className={`px-8 py-2 font-bold rounded-lg transition-all text-white ${
                  submitting
                    ? "bg-gray-600 cursor-not-allowed opacity-50"
                    : "bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-lg"
                }`}
              >
                {submitting ? "Submitting..." : "Submit Quiz"}
              </button>
            )}
          </div>
        </div>

        {/* Question Indicator */}
        <div className="mt-8 text-center">
          <p className="text-gray-400 text-sm">
            {Object.values(answers).filter((a) => a !== null).length} of{" "}
            {questions.length} questions answered
          </p>
        </div>
      </div>
    </div>
  );
}
