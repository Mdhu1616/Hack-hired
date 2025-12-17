import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const QUIZ_API_END_POINT = "http://localhost:5001/api/v1/quiz";

export default function QuizSelector() {
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${QUIZ_API_END_POINT}/topics`);
        if (response.data.success) {
          setTopics(response.data.topics);
        }
      } catch (err) {
        setError("Failed to load topics");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  const handleStartQuiz = () => {
    if (!selectedTopic) {
      setError("Please select a topic");
      return;
    }
    navigate(`/quiz/${selectedTopic}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Skill Assessment Quiz
          </h1>
          <p className="text-gray-300 text-lg">
            Test your knowledge across multiple programming topics
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Topic Selection */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur border border-gray-700 rounded-xl p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Select a Topic</h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin">
                <svg
                  className="w-8 h-8 text-purple-500"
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
              </div>
              <p className="text-gray-300 mt-2">Loading topics...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                {topics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => {
                      setSelectedTopic(topic);
                      setError("");
                    }}
                    className={`p-4 rounded-lg font-medium transition-all ${
                      selectedTopic === topic
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105"
                        : "bg-gray-700 text-gray-200 hover:bg-gray-600"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {/* Start Button */}
              <button
                onClick={handleStartQuiz}
                disabled={!selectedTopic}
                className={`w-full py-3 rounded-lg font-bold text-white transition-all ${
                  selectedTopic
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-xl transform hover:scale-105"
                    : "bg-gray-600 cursor-not-allowed opacity-50"
                }`}
              >
                Start Quiz
              </button>
            </>
          )}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 text-center">
            <div className="text-4xl mb-2">📚</div>
            <h3 className="text-white font-bold mb-2">Multiple Topics</h3>
            <p className="text-gray-400 text-sm">
              Choose from JavaScript, React, Python, SQL, and more
            </p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 text-center">
            <div className="text-4xl mb-2">🎯</div>
            <h3 className="text-white font-bold mb-2">Instant Feedback</h3>
            <p className="text-gray-400 text-sm">
              Get detailed results with explanations for each answer
            </p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 text-center">
            <div className="text-4xl mb-2">🚀</div>
            <h3 className="text-white font-bold mb-2">Course Recommendations</h3>
            <p className="text-gray-400 text-sm">
              Receive personalized learning paths based on your scores
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
