import AdvancedResult from '../../models/advanced/AdvancedResult.js';

// Cache for API responses
const quizCache = new Map();
const CACHE_TTL_MS = parseInt(process.env.CACHE_TTL_MS || '60000', 10);

function setCache(key, data) {
  quizCache.set(key, { ts: Date.now(), data });
}

function getCache(key) {
  const entry = quizCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    quizCache.delete(key);
    return null;
  }
  return entry.data;
}

function normalizeQuizApiItem(item) {
  // Normalize quiz item from API
  const q = { id: item.id || item._id || String(Math.random()).slice(2) };
  q.type = item.type === 'coding' ? 'coding' : 'mcq';
  q.question = item.question || item.description || item.title || '';
  q.topic = item.category || item.tags || item.topic || null;
  q.level = (item.level || 'basic').toLowerCase();

  // Normalize MCQ answers
  q.options = [];
  q.answer = null;
  if (item.answers && typeof item.answers === 'object') {
    // Extract answers from object
    for (const key of Object.keys(item.answers)) {
      const answer = item.answers[key];
      if (answer && answer.trim && answer.trim().length) q.options.push(answer);
    }
  }
  // Extract correct answer
  if (item.correct_answers && typeof item.correct_answers === 'object') {
    for (const [key, val] of Object.entries(item.correct_answers)) {
      if (String(val).toLowerCase().includes('true')) {
        const answerKey = key.replace('_correct', '');
        const answerValue = item.answers && item.answers[answerKey];
        if (answerValue) {
          q.answer = answerValue;
          break;
        }
      }
    }
  }

  // For alternative shapes
  if ((!q.options || q.options.length === 0) && item.choices) {
    q.options = Array.isArray(item.choices) ? item.choices.slice() : [];
  }
  if (!q.answer && item.correct_choice) q.answer = item.correct_choice;

  return q;
}

export const getDomains = async (req, res) => {
  // Get quiz domains/topics from API
  try {
    const cacheKey = 'domains_v1';
    const cached = getCache(cacheKey);
    if (cached) return res.json({ source: 'cache', domains: cached });

    const quizKey = process.env.QUIZAPI_KEY;
    if (!quizKey) return res.status(400).json({ message: 'QUIZAPI_KEY not configured' });

    // fetch a larger sample and collect categories/tags
    const url = `https://quizapi.io/api/v1/questions?limit=50`;
    const response = await fetch(url, { headers: { 'X-Api-Key': quizKey } });
    if (!response.ok) {
      const text = await response.text();
      console.warn('QuizAPI domains probe failed', response.status, text);
      return res.status(502).json({ message: 'Failed to fetch domains from QuizAPI', details: text });
    }
    const items = await response.json();
    const set = new Set();
    items.forEach(item => {
      if (item.category) set.add(item.category);
      if (item.tags && Array.isArray(item.tags)) item.tags.forEach(tag => set.add(tag));
    });
    const domains = Array.from(set).slice(0, 50).sort();
    setCache(cacheKey, domains);
    return res.json({ source: 'quizapi', domains });
  } catch (err) {
    console.error('getDomains error', err);
    return res.status(500).json({ message: 'Internal error discovering domains' });
  }
};

export const getQuestions = async (req, res) => {
  // Fetch questions by domain and limit
  try {
    const { domain, limit = 12 } = req.query;
    const cacheKey = `questions:${domain || 'any'}:${limit}`;
    const cached = getCache(cacheKey);
    if (cached) return res.json({ source: 'cache', questions: cached });

    const quizKey = process.env.QUIZAPI_KEY;
    if (!quizKey) return res.status(400).json({ message: 'QUIZAPI_KEY not configured' });

    const params = new URLSearchParams({ limit: String(limit) });
    if (domain) params.set('category', domain);
    const url = `https://quizapi.io/api/v1/questions?${params.toString()}`;
    const response = await fetch(url, { headers: { 'X-Api-Key': quizKey } });
    if (!response.ok) {
      const text = await response.text();
      console.warn('QuizAPI getQuestions failed', response.status, text);
      // Return error to frontend
      return res.status(502).json({ message: 'Failed to fetch questions from QuizAPI', details: text, status: response.status });
    }
    const items = await response.json();
    const questions = items.map(normalizeQuizApiItem);
    setCache(cacheKey, questions);
    return res.json({ source: 'quizapi', questions });
  } catch (err) {
    console.error('getQuestions error', err);
    return res.status(500).json({ message: 'Internal error fetching questions' });
  }
};

export const submitTest = async (req, res) => {
  // Evaluate and submit test answers
  try {
    const payload = req.body;
    if (!payload || !Array.isArray(payload.answers)) return res.status(400).json({ message: 'Invalid payload' });

    const answers = payload.answers;
    let correct = 0;
    const details = [];
    const weakAreasSet = new Set();

    // Evaluate MCQs locally by comparing provided answer to the answer in the submitted question object
    for (const a of answers) {
      if (a.type === 'mcq') {
        const isCorrect = a.answer && a.answer.trim && a.correct && (String(a.answer).trim() === String(a.correct).trim());
        if (isCorrect) correct++;
        details.push({ id: a.id, type: 'mcq', correct: !!isCorrect });
        if (!isCorrect) {
          if (a.topic) weakAreasSet.add(a.topic);
          else weakAreasSet.add('general');
        }
      } else if (a.type === 'coding') {
        // If JUDGE0 configured, submit to judge0; otherwise mark as pending review
        if (process.env.JUDGE0_API_URL) {
          try {
            const judgeUrl = process.env.JUDGE0_API_URL.replace(/\/$/, '') + '/submissions?base64_encoded=false&wait=true';
            const judgeResponse = await fetch(judgeUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ source_code: a.code || '', language_id: a.language_id || 71 })
            });
            const judgeResult = await judgeResponse.json();
            details.push({ id: a.id, type: 'coding', result: judgeResult });
          } catch (judgeError) {
            details.push({ id: a.id, type: 'coding', result: 'judge0-error' });
          }
        } else {
          details.push({ id: a.id, type: 'coding', result: 'pending-review' });
          // treat pending coding as weak area if no judge0
          weakAreasSet.add(a.topic || 'coding');
        }
      } else {
        details.push({ id: a.id, type: a.type || 'unknown', result: 'unsupported' });
      }
    }

    // Calculate score and weak areas
    const weakAreas = Array.from(weakAreasSet);
    const scorePercent = Math.round((answers.length ? (correct / answers.length) * 100 : 0));

    // Persist result summary for later feedback retrieval using model schema
    const result = await AdvancedResult.create({
      userId: payload.userId || null,
      language: payload.language || 'any',
      level: payload.level || 'basic',
      score: scorePercent,
      weakAreas,
      feedback: '',
      completedAt: new Date()
    });

    return res.json({ message: 'submitted', resultId: result._id, score: scorePercent, total: answers.length, weakAreas });
  } catch (err) {
    console.error('submitTest error', err);
    return res.status(500).json({ message: 'Internal error submitting test' });
  }
};

export const getFeedback = async (req, res) => {
  // Generate feedback for test result
  try {
    const { resultId } = req.params;
    if (!resultId) return res.status(400).json({ message: 'resultId required' });
    const result = await AdvancedResult.findById(resultId);
    if (!result) return res.status(404).json({ message: 'Result not found' });

    const openaiKey = process.env.OPENAI_API_KEY;
    const hfKey = process.env.HF_API_KEY || process.env.HF_API_KEY;
    const prompt = `You are an expert interviewer. The user took a test with ${result.total} questions and got ${result.correct} correct. Provide a short feedback summary with strengths, weaknesses, and 3 actionable recommendations.`;

    if (openaiKey) {
      try {
        const apiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'system', content: 'You are a helpful assistant.' }, { role: 'user', content: prompt }], max_tokens: 400 })
        });
        const apiResult = await apiResponse.json();
        const text = apiResult.choices && apiResult.choices[0] && apiResult.choices[0].message && apiResult.choices[0].message.content;
        return res.json({ source: 'openai', feedback: text || apiResult });
      } catch (openaiError) {
        console.warn('Feedback generation failed', openaiError);
      }
    }

    if (hfKey) {
      try {
        const hfResponse = await fetch('https://api-inference.huggingface.co/models/gpt2', {
          method: 'POST',
          headers: { Authorization: `Bearer ${hfKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ inputs: prompt })
        });
        const hfResult = await hfResponse.json();
        return res.json({ source: 'huggingface', feedback: hfResult });
      } catch (hfError) {
        console.warn('HF feedback failed', hfError);
      }
    }

    return res.status(503).json({ message: 'AI feedback not configured' });
  } catch (err) {
    console.error('getFeedback error', err);
    return res.status(500).json({ message: 'Internal error getting feedback' });
  }
};

export const getCourses = async (req, res) => {
  // Get course recommendations based on test results
  try {
    const { resultId } = req.query;
    if (!resultId) {
      const courses = [
        { id: 'c1', title: 'Data Structures - Beginner to Advanced', provider: 'Coursera', link: 'https://www.coursera.org' },
        { id: 'c2', title: 'Algorithms and Problem Solving', provider: 'edX', link: 'https://www.edx.org' }
      ];
      return res.json({ courses });
    }

    const result = await AdvancedResult.findById(resultId);
    if (!result) return res.status(404).json({ message: 'Result not found' });

    const weak = Array.isArray(result.weakAreas) && result.weakAreas.length ? result.weakAreas : ['programming'];
    const recommendations = [];
    const ytKey = process.env.YOUTUBE_API_KEY;

    for (const area of weak) {
      const topic = area || 'programming';
      const cached = getCache(`rec:yt:${topic.toLowerCase()}`);
      let videos = null;

      if (cached) {
        videos = cached;
      } else if (ytKey) {
        try {
          const q = encodeURIComponent(`${topic} tutorial`);
          const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=4&q=${q}&key=${ytKey}`;
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();
            videos = (data.items || []).map(item => ({
              title: item.snippet?.title || 'Video',
              channel: item.snippet?.channelTitle || '',
              link: `https://www.youtube.com/watch?v=${item.id.videoId}`
            }));
            setCache(`rec:yt:${topic.toLowerCase()}`, videos);
          } else {
            // fallback to search link
            videos = [{ title: `YouTube: ${topic} tutorials`, link: `https://www.youtube.com/results?search_query=${encodeURIComponent(topic + ' tutorial')}` }];
          }
        } catch (ytError) {
          console.warn('YouTube API fetch failed for', topic, ytError.message || ytError);
          videos = [{ title: `YouTube: ${topic} tutorials`, link: `https://www.youtube.com/results?search_query=${encodeURIComponent(topic + ' tutorial')}` }];
        }
      } else {
        // No API key — simple search link fallback
        videos = [{ title: `YouTube: ${topic} tutorials`, link: `https://www.youtube.com/results?search_query=${encodeURIComponent(topic + ' tutorial')}` }];
      }

      const qCourse = encodeURIComponent(topic);
      const courses = [
        { title: `${topic} courses on Coursera`, provider: 'Coursera', link: `https://www.coursera.org/search?query=${qCourse}` },
        { title: `${topic} courses on Udemy`, provider: 'Udemy', link: `https://www.udemy.com/courses/search/?q=${qCourse}` },
        { title: `${topic} learning paths on edX`, provider: 'edX', link: `https://www.edx.org/search?q=${qCourse}` }
      ];

      recommendations.push({ area: topic, videos, courses });
    }

    return res.json({ resultId, score: result.score, weakAreas: weak, recommendations });
  } catch (err) {
    console.error('getCourses error', err);
    return res.status(500).json({ message: 'Internal error generating recommendations' });
  }
};

export const getBadges = async (req, res) => {
  const { userId } = req.params;
  // Return user badges
  const badges = [
    { id: 'b1', name: 'Quick Learner', description: 'Completed a mock test with >80% score' },
    { id: 'b2', name: 'Problem Solver', description: 'Completed 5 mock tests' }
  ];
  return res.json({ userId: userId || null, badges });
};
