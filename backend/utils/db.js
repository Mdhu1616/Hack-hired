import mongoose from "mongoose";

/**
 * connectDB with retry/backoff
 * Tries to connect up to `maxRetries` times with exponential backoff.
 */
const connectDB = async ({ maxRetries = 5, baseDelay = 1000 } = {}) => {
    const uri = process.env.MONGO_URI;
    console.log(`🔌 Attempting to connect to MongoDB at: ${uri}`);

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            await mongoose.connect(uri, {
                serverSelectionTimeoutMS: 10000,
                socketTimeoutMS: 45000,
                // useNewUrlParser and useUnifiedTopology are defaults in modern mongoose
            });

            console.log('✅ MongoDB connected successfully');
            return true;
        } catch (error) {
            console.error(`❌ MongoDB connection attempt ${attempt + 1} failed: ${error.message}`);

            if (attempt === maxRetries) {
                console.error('❌ All MongoDB connection attempts failed.');
                // Re-throw so caller can handle exit
                throw error;
            }

            const delay = baseDelay * Math.pow(2, attempt); // exponential backoff
            console.log(`⏳ Retrying in ${delay}ms... (attempt ${attempt + 2}/${maxRetries + 1})`);
            await new Promise(res => setTimeout(res, delay));
        }
    }
};

export default connectDB;