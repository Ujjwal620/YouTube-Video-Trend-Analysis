const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Load mock data
const mockDataPath = path.join(__dirname, 'mock-data/mockData.json');
let mockData = {};
if (fs.existsSync(mockDataPath)) {
    mockData = JSON.parse(fs.readFileSync(mockDataPath, 'utf8'));
}

// Mock API endpoints
app.get('/api/videos/count', (req, res) => {
    res.json({ totalVideos: mockData.totalVideos || 1250000 });
});

app.get('/api/videos/summary', (req, res) => {
    res.json(mockData.summary || {});
});

app.get('/api/videos/top-views/:limit?', (req, res) => {
    const limit = parseInt(req.params.limit) || 10;
    res.json(mockData.topVideos?.slice(0, limit) || []);
});

app.get('/api/videos/yearly-stats', (req, res) => {
    res.json(mockData.yearlyStats || []);
});

app.get('/api/videos/country-distribution', (req, res) => {
    res.json(mockData.countryDistribution || []);
});

app.get('/api/videos/top-channels/:limit?', (req, res) => {
    const limit = parseInt(req.params.limit) || 10;
    res.json(mockData.topChannels?.slice(0, limit) || []);
});

app.get('/api/videos/monthly-trend/:year?', (req, res) => {
    res.json(mockData.monthlyTrend || []);
});

app.get('/api/videos/category-popularity', (req, res) => {
    res.json([
        { _id: 1, count: 150000, avgViews: 45000 },
        { _id: 2, count: 120000, avgViews: 52000 },
        { _id: 10, count: 180000, avgViews: 62000 },
        { _id: 15, count: 90000, avgViews: 38000 },
        { _id: 17, count: 110000, avgViews: 55000 }
    ]);
});

app.get('/api/videos/popular-tags/:limit?', (req, res) => {
    const limit = parseInt(req.params.limit) || 10;
    res.json([
        { _id: "trending", count: 450000 },
        { _id: "viral", count: 380000 },
        { _id: "music", count: 320000 },
        { _id: "gaming", count: 290000 },
        { _id: "tutorial", count: 250000 }
    ].slice(0, limit));
});

app.get('/api/videos/country-performance', (req, res) => {
    res.json([
        { _id: "US", avgViews: 65000, avgLikes: 3200, totalVideos: 350000 },
        { _id: "IN", avgViews: 55000, avgLikes: 2800, totalVideos: 300000 },
        { _id: "GB", avgViews: 60000, avgLikes: 3000, totalVideos: 150000 },
        { _id: "CA", avgViews: 58000, avgLikes: 2900, totalVideos: 100000 },
        { _id: "AU", avgViews: 62000, avgLikes: 3100, totalVideos: 80000 }
    ]);
});

app.get('/api/videos/view-range/:min/:max', (req, res) => {
    res.json([
        { title: "Video in Range 1", channel_title: "Channel A", views: 2500000, likes: 125000, country: "US" },
        { title: "Video in Range 2", channel_title: "Channel B", views: 3000000, likes: 150000, country: "GB" },
        { title: "Video in Range 3", channel_title: "Channel C", views: 2000000, likes: 100000, country: "IN" }
    ]);
});

// Default route
app.get('/', (req, res) => {
    res.send('YouTube Trend Analysis (Mock Mode) - Server is running!');
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Mock Server running on port ${PORT}`);
    console.log(`🌐 Frontend available at http://localhost:${PORT}`);
    console.log(`📊 Using mock data - No MongoDB required`);
});