import mongoose from 'mongoose';

const advancedCourseSchema = new mongoose.Schema({
  title: String,
  description: String,
  url: String,
  domain: String,
  skillTag: String // e.g., recursion, SQL joins
});

export default mongoose.model('AdvancedCourse', advancedCourseSchema);
