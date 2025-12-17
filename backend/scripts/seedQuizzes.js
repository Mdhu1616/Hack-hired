/**
 * Seed MongoDB with parsed quiz questions
 * Run: node backend/scripts/seedQuizzes.js
 */

import mongoose from "mongoose";
import Quiz from "../models/quiz.model.js";
import { parseAllQuizzes } from "./parseQuizzes.js";
import fetchAndParseSources from "./fetchAndParseSources.js";
import dotenv from "dotenv";

dotenv.config();

async function seedQuizzes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing quizzes
    const deleted = await Quiz.deleteMany({});
    console.log(`🗑️  Deleted ${deleted.deletedCount} existing quiz entries`);

    // Parse internal quizzes
    const localQuizzes = parseAllQuizzes();
    console.log(`📊 Parsed ${localQuizzes.length} local quiz questions`);

    // Parse external sources if provided via env variable QUIZ_SOURCES (comma separated raw URLs)
    let externalQuizzes = [];
    const rawSources = process.env.QUIZ_SOURCES || "";
    if (rawSources.trim()) {
      const urls = rawSources.split(',').map(s => s.trim()).filter(Boolean);
      console.log(`🌐 Fetching external sources (${urls.length})...`);
      externalQuizzes = await fetchAndParseSources(urls);
      console.log(`📥 Parsed ${externalQuizzes.length} external quiz questions`);
    }

    const quizzes = [...localQuizzes, ...externalQuizzes];
    console.log(`📊 Total quiz questions to insert: ${quizzes.length}`);

    if (quizzes.length > 0) {
      const inserted = await Quiz.insertMany(quizzes);
      console.log(`✅ Inserted ${inserted.length} quiz questions into MongoDB`);
    } else {
      console.log('⚠️  No quizzes found to insert');
    }

    // Show summary by topic
    const topics = await Quiz.aggregate([
      { $group: { _id: "$topic", count: { $sum: 1 } } }
    ]);

    console.log("\n📋 Quiz Summary by Topic:");
    topics.forEach(t => {
      console.log(`  - ${t._id}: ${t.count} questions`);
    });

    await mongoose.connection.close();
    console.log("\n✅ Seeding completed successfully!");
    process.exit(0);

  } catch (error) {
    console.error("❌ Error seeding quizzes:", error.message);
    process.exit(1);
  }
}

seedQuizzes();
