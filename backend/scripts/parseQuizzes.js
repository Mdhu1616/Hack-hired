/**
 * Markdown Parser for LinkedIn Skill Assessments
 * Extracts MCQs from markdown format and converts to JSON
 */

const markdownQuizzes = {
  "JavaScript": `
#### Q1: What is the result of typeof null?
- [ ] object
- [x] null
- [ ] undefined
- [ ] number

#### Q2: What does the spread operator (...) do?
- [ ] Compresses array elements
- [x] Spreads array elements
- [ ] Removes duplicates
- [ ] Sorts array

#### Q3: What is a closure?
- [ ] A function that closes the browser
- [x] A function that has access to variables from its parent scope
- [ ] A loop that closes automatically
- [ ] None of the above
`,

  "React": `
#### Q1: What is JSX?
- [ ] JavaScript XML
- [x] JavaScript XML syntax extension
- [ ] Java XML
- [ ] None of the above

#### Q2: What is a component in React?
- [ ] A JavaScript function
- [ ] A JavaScript class
- [x] A reusable piece of UI
- [ ] All of the above

#### Q3: What hook is used for side effects?
- [ ] useState
- [x] useEffect
- [ ] useContext
- [ ] useReducer
`,

  "Python": `
#### Q1: What is the output of print(2 ** 3)?
- [ ] 5
- [ ] 6
- [x] 8
- [ ] 9

#### Q2: What is a lambda function?
- [ ] A function with a name
- [x] An anonymous function
- [ ] A function with multiple parameters
- [ ] None of the above

#### Q3: What does the 'with' statement do?
- [ ] Adds values together
- [x] Manages resources like file handling
- [ ] Repeats a block of code
- [ ] Checks conditions
`,

  "SQL": `
#### Q1: What does SELECT * FROM users mean?
- [ ] Select a user
- [x] Select all columns from users table
- [ ] Select one user
- [ ] None of the above

#### Q2: What is a JOIN in SQL?
- [ ] A type of loop
- [x] Combines rows from multiple tables
- [ ] Deletes rows
- [ ] Adds new columns

#### Q3: What is an INDEX in SQL?
- [ ] A numbered list
- [x] A structure to speed up data retrieval
- [ ] A primary key
- [ ] None of the above
`,

  "HTML": `
#### Q1: What does HTML stand for?
- [ ] Hyper Text Markup Language
- [x] HyperText Markup Language
- [ ] High Tech Modern Language
- [ ] Home Tool Markup Language

#### Q2: What is the purpose of semantic HTML?
- [ ] To make HTML look better
- [x] To give meaning to the structure
- [ ] To reduce file size
- [ ] None of the above

#### Q3: What tag is used for the main content?
- [ ] <header>
- [ ] <footer>
- [x] <main>
- [ ] <content>
`
};

/**
 * Parse markdown quiz format and extract questions
 * @param {string} markdown - Raw markdown text
 * @param {string} topic - Topic name
 * @returns {Array} Array of quiz objects
 */
function parseMarkdownQuiz(markdown, topic) {
  const questions = [];
  const questionBlocks = markdown.split('####').filter(block => block.trim());

  questionBlocks.forEach((block, index) => {
    const lines = block.trim().split('\n').filter(line => line.trim());
    
    if (lines.length >= 5) {
      const questionText = lines[0].replace(/Q\d+:\s*/, '').trim();
      const options = [];
      let correctAnswer = 0;

      for (let i = 1; i < lines.length && options.length < 4; i++) {
        const line = lines[i].trim();
        if (line.startsWith('- [')) {
          const isCorrect = line.includes('[x]');
          if (isCorrect) {
            correctAnswer = options.length;
          }
          const option = line.replace(/- \[.\]\s*/, '').trim();
          if (option) options.push(option);
        }
      }

      if (options.length === 4) {
        questions.push({
          topic,
          question: questionText,
          options,
          correctAnswer,
          difficulty: index < 5 ? 'Beginner' : (index < 10 ? 'Intermediate' : 'Advanced'),
          explanation: ''
        });
      }
    }
  });

  return questions;
}

/**
 * Convert all markdown quizzes to JSON
 * @returns {Array} All parsed quiz questions
 */
export function parseAllQuizzes() {
  const allQuestions = [];

  for (const [topic, markdown] of Object.entries(markdownQuizzes)) {
    const questions = parseMarkdownQuiz(markdown, topic);
    allQuestions.push(...questions);
  }

  return allQuestions;
}

export { markdownQuizzes };
