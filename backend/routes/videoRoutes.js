const express = require('express');
const router = express.Router();
const { queries } = require('../queries/videoQueries');

// Get total video count
router.get('/count', async (req, res) => {
    try {
        const count = await queries.getTotalVideos();
        res.json({ 
            totalVideos: count,
            formatted: count.toLocaleString(),
            message: `Total videos in database: ${count.toLocaleString()}`
        });
    } catch (error) {
        res.status(500).json({ 
            error: error.message,
            message: "Failed to get video count" 
        });
    }
});

// Get statistics summary
router.get('/summary', async (req, res) => {
    try {
        const summary = await queries.getStatisticsSummary();
        const data = summary[0] || {};
        
        // Format numbers for display
        const formatted = {
            totalVideos: data.totalVideos?.toLocaleString() || "0",
            totalViews: data.totalViews?.toLocaleString() || "0",
            totalLikes: data.totalLikes?.toLocaleString() || "0",
            totalComments: data.totalComments?.toLocaleString() || "0",
            avgEngagement: data.avgEngagement?.toFixed(2) || "0.00",
            avgViews: Math.round(data.avgViews || 0).toLocaleString(),
            avgLikes: Math.round(data.avgLikes || 0).toLocaleString()
        };
        
        res.json({
            raw: data,
            formatted: formatted
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get top videos by views
router.get('/top-views/:limit?', async (req, res) => {
    try {
        const limit = parseInt(req.params.limit) || 10;
        const videos = await queries.getTopVideosByViews(limit);
        
        // Format for display
        const formattedVideos = videos.map(video => ({
            title: video.title,
            channel: video.channel_title,
            views: video.views?.toLocaleString(),
            likes: video.likes?.toLocaleString(),
            country: video.country,
            engagement: video.engagement_ratio?.toFixed(2),
            raw: {
                views: video.views,
                likes: video.likes
            }
        }));
        
        res.json({
            count: videos.length,
            videos: formattedVideos,
            raw: videos
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get yearly statistics
router.get('/yearly-stats', async (req, res) => {
    try {
        const stats = await queries.getYearlyStats();
        
        // Format for display
        const formattedStats = stats.map(stat => ({
            year: stat._id,
            totalVideos: stat.totalVideos?.toLocaleString(),
            avgViews: Math.round(stat.avgViews || 0).toLocaleString(),
            avgLikes: Math.round(stat.avgLikes || 0).toLocaleString(),
            totalViews: stat.totalViews?.toLocaleString(),
            raw: {
                totalVideos: stat.totalVideos,
                avgViews: stat.avgViews,
                avgLikes: stat.avgLikes,
                totalViews: stat.totalViews
            }
        }));
        
        res.json(formattedStats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get country distribution
router.get('/country-distribution', async (req, res) => {
    try {
        const distribution = await queries.getCountryDistribution();
        res.json(distribution);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get category popularity
router.get('/category-popularity', async (req, res) => {
    try {
        const popularity = await queries.getCategoryPopularity();
        res.json(popularity);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get top channels
router.get('/top-channels/:limit?', async (req, res) => {
    try {
        const limit = parseInt(req.params.limit) || 10;
        const channels = await queries.getTopChannels(limit);
        res.json(channels);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get monthly trend
router.get('/monthly-trend/:year?', async (req, res) => {
    try {
        const year = req.params.year || 2023;
        const trend = await queries.getMonthlyTrend(year);
        res.json(trend);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get popular tags
router.get('/popular-tags/:limit?', async (req, res) => {
    try {
        const limit = parseInt(req.params.limit) || 20;
        const tags = await queries.getPopularTags(limit);
        res.json(tags);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get country performance
router.get('/country-performance', async (req, res) => {
    try {
        const performance = await queries.getCountryPerformance();
        res.json(performance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Search videos
router.get('/search/:term', async (req, res) => {
    try {
        const videos = await queries.searchVideos(req.params.term);
        res.json(videos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get videos by view range
router.get('/view-range/:min/:max', async (req, res) => {
    try {
        const min = parseInt(req.params.min);
        const max = parseInt(req.params.max);
        const videos = await queries.getVideosByViewRange(min, max);
        res.json(videos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Test endpoint
router.get('/test', (req, res) => {
    res.json({
        message: "YouTube Trend Analysis API is working!",
        endpoints: [
            '/count - Total videos',
            '/summary - Statistics',
            '/top-views - Top viewed videos',
            '/yearly-stats - Yearly statistics',
            '/country-distribution - Country data',
            '/top-channels - Top channels',
            '/monthly-trend/:year - Monthly trends',
            '/category-popularity - Category data',
            '/popular-tags - Popular tags',
            '/country-performance - Country performance',
            '/search/:term - Search videos',
            '/view-range/:min/:max - Videos by view range'
        ]
    });
});

module.exports = router;