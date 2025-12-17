import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const QUIZ_API_END_POINT = "http://localhost:5001/api/v1/quiz";

export default function QuizResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, detailedResults, topic } = location.state || {};

  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");

  useEffect(() => {
    if (!result) {
      navigate("/quiz");
      return;
    }

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${QUIZ_API_END_POINT}/recommend`,
          {
            topic,
            percentage: result.percentage,
            difficulty: result.grade
          }
        );

        if (response.data.success) {
          setRecommendations(response.data.recommendations);
        }
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [result, topic, navigate]);

  if (!result) {
    return null;
  }

  const getGradeColor = (grade) => {
    switch (grade) {
      case "A":
        return "text-green-400";
      case "B":
        return "text-blue-400";
      case "C":
        return "text-yellow-400";
      default:
        return "text-red-400";
    }
  };

  const getPercentageColor = (percentage) => {
    if (percentage >= 80) return "from-green-600 to-emerald-600";
    if (percentage >= 60) return "from-blue-600 to-cyan-600";
    if (percentage >= 40) return "from-yellow-600 to-orange-600";
    return "from-red-600 to-pink-600";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 pb-10">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Quiz Complete!</h1>
          <p className="text-gray-400 text-lg">Here are your results for {topic}</p>
        </div>

        {/* Score Card */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur border border-gray-700 rounded-xl p-8 shadow-2xl mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Score Display */}
            <div className="flex flex-col items-center justify-center">
              <div className={`relative w-40 h-40 rounded-full border-8 border-gray-700 flex items-center justify-center bg-gradient-to-br ${getPercentageColor(result.percentage)}`}>
                <div className="text-center">
                  <div className="text-6xl font-bold text-white">
                    {result.percentage}%
                  </div>
                  <div className={`text-3xl font-bold ${getGradeColor(result.grade)}`}>
                    Grade: {result.grade}
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="flex flex-col justify-center space-y-6">
              <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">Total Questions</p>
                <p className="text-3xl font-bold text-white">
                  {result.totalQuestions}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-500 bg-opacity-20 rounded-lg p-4 border border-green-500">
                  <p className="text-green-300 text-sm mb-1">Correct</p>
                  <p className="text-2xl font-bold text-green-300">
                    {result.correctAnswers}
                  </p>
                </div>

                <div className="bg-red-500 bg-opacity-20 rounded-lg p-4 border border-red-500">
                  <p className="text-red-300 text-sm mb-1">Wrong</p>
                  <p className="text-2xl font-bold text-red-300">
                    {result.wrongAnswers}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
          <div className="flex border-b border-gray-700">
            <button
              onClick={() => setActiveTab("summary")}
              className={`flex-1 py-4 font-bold transition-all ${
                activeTab === "summary"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveTab("details")}
              className={`flex-1 py-4 font-bold transition-all ${
                activeTab === "details"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Detailed Results
            </button>
            <button
              onClick={() => setActiveTab("recommendations")}
              className={`flex-1 py-4 font-bold transition-all ${
                activeTab === "recommendations"
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Recommendations
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {/* Summary Tab */}
            {activeTab === "summary" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-2">Performance</p>
                    <p className="text-2xl font-bold text-white">
                      {result.percentage >= 80
                        ? "Excellent!"
                        : result.percentage >= 60
                        ? "Good!"
                        : result.percentage >= 40
                        ? "Fair"
                        : "Need Improvement"}
                    </p>
                  </div>
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-2">Time Taken</p>
                    <p className="text-2xl font-bold text-white">
                      {new Date(result.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="bg-gray-700 bg-opacity-50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-2">Topic</p>
                    <p className="text-2xl font-bold text-white">{topic}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Results Tab */}
            {activeTab === "details" && (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {detailedResults && detailedResults.map((result, index) => (
                  <div
                    key={index}
                    className={`border-l-4 p-4 rounded ${
                      result.isCorrect
                        ? "bg-green-500 bg-opacity-10 border-green-500"
                        : "bg-red-500 bg-opacity-10 border-red-500"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-bold text-white flex-1">
                        {index + 1}. {result.question}
                      </p>
                      <span
                        className={`ml-2 px-3 py-1 rounded text-sm font-bold ${
                          result.isCorrect
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                        }`}
                      >
                        {result.isCorrect ? "✓" : "✗"}
                      </span>
                    </div>

                    <div className="text-sm space-y-2">
                      <p className="text-gray-300">
                        <span className="font-semibold">Your Answer:</span>{" "}
                        {result.userAnswer !== null
                          ? result.options?.[result.userAnswer] ||
                            "Not answered"
                          : "Not answered"}
                      </p>
                      {!result.isCorrect && (
                        <p className="text-green-300">
                          <span className="font-semibold">Correct Answer:</span>{" "}
                          {result.options?.[result.correctAnswer] || "N/A"}
                        </p>
                      )}
                      {result.explanation && (
                        <p className="text-gray-400 italic mt-2">
                          📝 {result.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recommendations Tab */}
            {activeTab === "recommendations" && (
              <div>
                {loading ? (
                  <div className="text-center py-8">
                    <svg
                      className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-2"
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
                    <p className="text-gray-300">Loading recommendations...</p>
                  </div>
                ) : recommendations ? (
                  <div className="space-y-4">
                    <div className="bg-blue-500 bg-opacity-20 rounded-lg p-4 border border-blue-500">
                      <p className="text-blue-300 font-semibold">
                        Based on your {result.percentage}% score, here are recommended resources:
                      </p>
                    </div>

                    <div className="space-y-3">
                      {recommendations.courses &&
                        recommendations.courses.map((course, index) => (
                          <a
                            key={index}
                            href={course.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block bg-gray-700 bg-opacity-50 hover:bg-opacity-70 transition-all rounded-lg p-4 border border-gray-600"
                          >
                            <p className="text-white font-bold mb-1">
                              {course.title}
                            </p>
                            <p className="text-gray-400 text-sm">
                              Click to open resource →
                            </p>
                          </a>
                        ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">
                    No recommendations available
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center mt-8">
          <button
            onClick={() => navigate("/quiz")}
            className="px-6 py-2 bg-gray-700 text-white hover:bg-gray-600 rounded-lg font-bold transition-all"
          >
            Try Another Quiz
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg rounded-lg font-bold transition-all"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}
