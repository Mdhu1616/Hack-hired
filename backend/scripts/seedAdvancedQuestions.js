import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment from backend/.env
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const AdvancedQuestion = (await import('../models/advanced/AdvancedQuestion.js')).default;

const sampleQuestions = [
  // MCQs
  {
    type: 'mcq',
    language: 'General',
    level: 'basic',
    topic: 'Arrays',
    question: 'What is the time complexity of accessing an element by index in a typical array?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 'O(1)',
    source: 'seed'
  },
  {
    type: 'mcq',
    language: 'JavaScript',
    level: 'intermediate',
    topic: 'Sorting',
    question: 'Which sorting algorithm has the best average-case time complexity?',
    options: ['Bubble Sort', 'Quick Sort', 'Selection Sort', 'Insertion Sort'],
    answer: 'Quick Sort',
    source: 'seed'
  },
  {
    type: 'mcq',
    language: 'General',
    level: 'basic',
    topic: 'Linked Lists',
    question: 'Which operation is cheapest (time complexity) on a singly linked list if you have a pointer to the node?',
    options: ['Insert at head', 'Random access by index', 'Delete at tail with no prev pointer', 'Access middle element'],
    answer: 'Insert at head',
    source: 'seed'
  },

  // Coding problems
  {
    type: 'coding',
    language: 'JavaScript',
    level: 'basic',
    topic: 'Arrays',
    question: 'Given an array of integers and a target, return indices of the two numbers such that they add up to target. Return any pair of indices. (Assume exactly one solution.)',
    testCases: [
      { input: JSON.stringify({ nums: [2,7,11,15], target: 9 }), expected: JSON.stringify([0,1]) },
      { input: JSON.stringify({ nums: [3,2,4], target: 6 }), expected: JSON.stringify([1,2]) }
    ],
    source: 'seed'
  },
  {
    type: 'coding',
    language: 'JavaScript',
    level: 'intermediate',
    topic: 'Linked Lists',
    question: 'Reverse a singly linked list and return the new head. Input will be provided as an array representation of node values; expected output should be the reversed array representing node values.',
    testCases: [
      { input: JSON.stringify([1,2,3,4,5]), expected: JSON.stringify([5,4,3,2,1]) },
      { input: JSON.stringify([1,2]), expected: JSON.stringify([2,1]) }
    ],
    source: 'seed'
  },
  {
    type: 'coding',
    language: 'Python',
    level: 'advanced',
    topic: 'Trees',
    question: 'Given the root of a binary tree, return the inorder traversal of its nodes\' values. Input expressed as level order array with nulls for missing nodes.',
    testCases: [
      { input: JSON.stringify([1,null,2,3]), expected: JSON.stringify([1,3,2]) }
    ],
    source: 'seed'
  }
];

async function seed() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGOURL || process.env.DATABASE;
  if (!mongoUri) {
    console.error('MONGO_URI not found in environment. Please set it in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    // Insert without duplicating seed entries (use source: 'seed' marker)
    const existing = await AdvancedQuestion.find({ source: 'seed' });
    if (existing.length) {
      console.log(`Found ${existing.length} existing seed documents. Skipping insert.`);
    } else {
      const inserted = await AdvancedQuestion.insertMany(sampleQuestions);
      console.log(`Inserted ${inserted.length} AdvancedQuestion docs.`);
    }
  } catch (err) {
    console.error('Error seeding questions:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected. Seed script finished.');
    process.exit(0);
  }
}

seed();
