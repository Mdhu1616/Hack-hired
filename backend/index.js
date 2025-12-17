import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import quizRoute from "./routes/quiz.route.js";

dotenv.config({});

const app = express();

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Configure CORS origins from environment. Supports comma-separated list in FRONTEND_ORIGINS
const rawAllowed = process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawAllowed.split(',').map(s => s.trim()).filter(Boolean);

const corsOptions = {
    origin: function(origin, callback) {
        // Allow non-browser requests (no origin)
        if (!origin) return callback(null, true);

        // Exact match against configured allowed origins only
        if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);

        // Deny other origins explicitly
        return callback(new Error('CORS policy: origin not allowed'));
    },
    credentials: true
};

app.use((req, res, next) => {
    // attach allowed origins to responses for debugging if needed
    res.locals.allowedOrigins = allowedOrigins;
    next();
});

app.use(cors(corsOptions));

const PORT = process.env.PORT || 3000;


// api's

app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/quiz", quizRoute);

// Lightweight health check for readiness (does not require DB)
app.get('/health', (req, res) => {
    res.status(200).json({ ok: true, env: process.env.NODE_ENV || 'development' });
});




// Global error handler
app.use((err, req, res, next) => {
    console.error('Global Error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Connect to DB first, then start server. This prevents the server from accepting requests when DB is unavailable.
const startServer = async () => {
    try {
        console.log('🚀 Starting server...');
        await connectDB();
        const server = app.listen(PORT, () => {
            console.log(`✅ Server running at port ${PORT}`);
            console.log(`🌐 Frontend should connect to: http://localhost:${PORT}`);
            console.log(`📡 Health check: http://localhost:${PORT}/health`);
        });
        
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`❌ Port ${PORT} is already in use. Kill the process or change PORT in .env`);
            } else {
                console.error(`❌ Server error: ${err.message}`);
            }
            process.exit(1);
        });
    } catch (error) {
        console.error('❌ Failed to start server:');
        console.error(error.message);
        process.exit(1);
    }
};

startServer();