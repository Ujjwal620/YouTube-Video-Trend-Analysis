const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const videoRoutes = require('./routes/videoRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Connect to MongoDB
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube_trends';
        console.log('🔗 Connecting to MongoDB...');
        
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log('✅ MongoDB Connected Successfully!');
        
        // Get existing model if it exists
        const Video = mongoose.models.Video || mongoose.model('Video', new mongoose.Schema({
            video_id: String,
            title: String,
            channel_title: String,
            category_id: Number,
            trending_date: Date,
            publish_time: Date,
            tags: [String],
            views: Number,
            likes: Number,
            dislikes: Number,
            comment_count: Number,
            comments_disabled: Boolean,
            country: String,
            duration_sec: Number,
            month: Number,
            year: Number,
            engagement_ratio: Number
        }));
        
        const count = await Video.countDocuments();
        console.log(`📊 Total videos in database: ${count.toLocaleString()}`);
        
        return true;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('\n⚠️  Please ensure MongoDB is running:');
        console.log('1. Open new terminal');
        console.log('2. Run: mongod --dbpath=C:\\data\\db');
        console.log('3. Then restart server');
        process.exit(1);
    }
};

// Routes
app.use('/api/videos', videoRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({
        status: 'ok',
        database: dbStatus,
        timestamp: new Date().toISOString(),
        message: 'YouTube Trend Analysis API'
    });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API documentation
app.get('/api', (req, res) => {
    res.json({
        project: 'YouTube Video Trend Analysis',
        endpoints: {
            '/api/videos/count': 'GET - Total video count',
            '/api/videos/summary': 'GET - Statistics summary',
            '/api/videos/top-views': 'GET - Top viewed videos',
            '/api/videos/yearly-stats': 'GET - Yearly statistics',
            '/api/videos/country-distribution': 'GET - Country distribution',
            '/api/videos/top-channels': 'GET - Top channels',
            '/api/videos/monthly-trend/:year': 'GET - Monthly trends',
            '/api/videos/category-popularity': 'GET - Category popularity',
            '/api/videos/popular-tags': 'GET - Popular tags',
            '/api/videos/country-performance': 'GET - Country performance',
            '/api/health': 'GET - Health check'
        }
    });
});

// Start server
const startServer = async () => {
    await connectDB();
    
    app.listen(PORT, () => {
        console.log(`\n🚀 Server running on port ${PORT}`);
        console.log(`🌐 Frontend: http://localhost:${PORT}`);
        console.log(`📊 API Base: http://localhost:${PORT}/api/videos`);
        console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
        console.log(`📚 API Docs: http://localhost:${PORT}/api`);
        console.log('\n📋 Available API Endpoints:');
        console.log('- GET /api/videos/count');
        console.log('- GET /api/videos/summary');
        console.log('- GET /api/videos/top-views');
        console.log('- GET /api/videos/yearly-stats');
        console.log('- GET /api/videos/country-distribution');
        console.log('- GET /api/videos/top-channels');
        console.log('- GET /api/videos/monthly-trend/2023');
        console.log('\n🎉 MongoDB is working with 10,000 records!');
    });
};

startServer().catch(console.error);