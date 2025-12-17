import axios from 'axios';

/**
 * Very small markdown parser for MCQs fetched from raw GitHub files.
 * Expects questions in the style used earlier: sections starting with '####' and lines with '- [x]' or '- [ ]'
 */
function parseMarkdownBlocks(markdown, topicFallback = 'Imported') {
  const questions = [];
  if (!markdown || typeof markdown !== 'string') return questions;

  const blocks = markdown.split('####').filter(b => b.trim());
  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    const qText = lines[0].replace(/^Q\d+:?/i, '').trim();
    const options = [];
    let correctIndex = 0;
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('- [')) {
        const isCorrect = line.includes('[x]');
        const opt = line.replace(/- \[.?\]\s*/, '').trim();
        if (opt) {
          if (isCorrect) correctIndex = options.length;
          options.push(opt);
        }
      }
    }
    if (options.length >= 2) {
      questions.push({
        topic: topicFallback,
        question: qText,
        options: options.slice(0,4),
        correctAnswer: correctIndex,
        difficulty: 'Intermediate',
        explanation: ''
      });
    }
  });
  return questions;
}

export async function fetchAndParseSources(sourceUrls = []) {
  const all = [];
  for (const src of sourceUrls) {
    try {
      const resp = await axios.get(src, { timeout: 20000 });
      const contentType = resp.headers['content-type'] || '';
      const body = resp.data;

      // Derive topic name from URL path if possible
      let topic = 'Imported';
      try {
        const pathParts = new URL(src).pathname.split('/');
        topic = pathParts[pathParts.length - 1].replace(/\.md|\.txt|\.json|\.mdx/gi, '') || 'Imported';
      } catch (e) {}

      if (typeof body === 'string') {
        // Remove common license blocks and badge/boilerplate lines to avoid importing license/readme noise
        let cleaned = body.replace(/(^|\n)#+\s*license[\s\S]*?(?=\n#+|$)/gi, '\n');
        cleaned = cleaned.replace(/(^|\n)license[:\-\s\S]*?(?=\n{2,}|$)/gi, '\n');
        cleaned = cleaned.replace(/MIT License|Apache License|GNU General Public License/gi, '');
        // Remove common badge lines (markdown images) and very long license blocks
        cleaned = cleaned.split('\n').filter(l => !/^!\[.*\]\(.*\)/.test(l)).join('\n');

        const parsed = parseMarkdownBlocks(cleaned, topic);
        // Filter out any parsed items that look like license/readme metadata accidentally parsed
        const filtered = parsed.filter(q => {
          const t = (q.question || '').toLowerCase();
          if (!t) return false;
          if (t.includes('license') || t.includes('readme') || t.includes('copyright')) return false;
          return true;
        });
        all.push(...filtered);
      } else if (typeof body === 'object') {
        // try to map JSON structures
        if (Array.isArray(body)) {
          body.forEach(item => {
            if (item.question && item.options) {
              all.push({ topic, question: item.question, options: item.options.slice(0,4), correctAnswer: item.correctAnswer || 0, difficulty: item.difficulty || 'Intermediate', explanation: item.explanation || '' });
            }
          });
        }
      }
    } catch (error) {
      console.warn(`Failed to fetch ${src}: ${error.message}`);
      continue;
    }
  }
  return all;
}

export default fetchAndParseSources;
