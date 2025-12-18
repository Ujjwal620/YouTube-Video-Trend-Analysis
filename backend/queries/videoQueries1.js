const mongoose = require('mongoose');

// Get existing model or create it
const getVideoModel = () => {
    if (mongoose.models.Video) {
        return mongoose.models.Video;
    }
    
    const videoSchema = new mongoose.Schema({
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
    });
    
    return mongoose.model('Video', videoSchema);
};

// 20+ MongoDB Queries
const queries = {
    // 1. Total number of videos
    getTotalVideos: async () => {
        const Video = getVideoModel();
        return await Video.countDocuments();
    },

    // 2. Most viewed videos
    getTopVideosByViews: async (limit = 10) => {
        const Video = getVideoModel();
        return await Video.find().sort({ views: -1 }).limit(limit);
    },

    // 3. Most liked videos
    getTopVideosByLikes: async (limit = 10) => {
        const Video = getVideoModel();
        return await Video.find().sort({ likes: -1 }).limit(limit);
    },

    // 4. Average views per video
    getAverageViews: async () => {
        const Video = getVideoModel();
        const result = await Video.aggregate([
            { $group: { _id: null, avgViews: { $avg: "$views" } } }
        ]);
        return result[0]?.avgViews || 0;
    },

    // 5. Videos by country
    getVideosByCountry: async (country) => {
        const Video = getVideoModel();
        return await Video.find({ country }).limit(20);
    },

    // 6. Top channels by video count
    getTopChannels: async (limit = 10) => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: { _id: "$channel_title", videoCount: { $sum: 1 } } },
            { $sort: { videoCount: -1 } },
            { $limit: limit }
        ]);
    },

    // 7. Videos by category
    getVideosByCategory: async (categoryId) => {
        const Video = getVideoModel();
        return await Video.find({ category_id: categoryId }).limit(20);
    },

    // 8. Yearly statistics
    getYearlyStats: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: { 
                _id: "$year", 
                totalVideos: { $sum: 1 },
                avgViews: { $avg: "$views" },
                avgLikes: { $avg: "$likes" },
                totalViews: { $sum: "$views" }
            }},
            { $sort: { _id: 1 } }
        ]);
    },

    // 9. Monthly trend
    getMonthlyTrend: async (year) => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $match: { year: parseInt(year) } },
            { $group: { 
                _id: "$month", 
                videoCount: { $sum: 1 },
                avgEngagement: { $avg: "$engagement_ratio" }
            }},
            { $sort: { _id: 1 } }
        ]);
    },

    // 10. Country-wise distribution
    getCountryDistribution: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: { 
                _id: "$country", 
                count: { $sum: 1 },
                avgViews: { $avg: "$views" }
            }},
            { $sort: { count: -1 } }
        ]);
    },

    // 11. Videos with highest engagement
    getHighEngagementVideos: async (limit = 10) => {
        const Video = getVideoModel();
        return await Video.find().sort({ engagement_ratio: -1 }).limit(limit);
    },

    // 12. Videos with comments disabled
    getVideosWithCommentsDisabled: async () => {
        const Video = getVideoModel();
        return await Video.find({ comments_disabled: true }).limit(20);
    },

    // 13. Duration analysis
    getDurationAnalysis: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: {
                _id: null,
                avgDuration: { $avg: "$duration_sec" },
                minDuration: { $min: "$duration_sec" },
                maxDuration: { $max: "$duration_sec" }
            }}
        ]);
    },

    // 14. Tag frequency analysis
    getPopularTags: async (limit = 20) => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $unwind: "$tags" },
            { $group: { _id: "$tags", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: limit }
        ]);
    },

    // 15. Like to view ratio
    getBestLikeToViewRatio: async (limit = 10) => {
        const Video = getVideoModel();
        const videos = await Video.find().limit(1000);
        return videos.map(v => ({
            title: v.title,
            likes: v.likes,
            views: v.views,
            ratio: (v.likes / v.views * 100).toFixed(2)
        })).sort((a, b) => b.ratio - a.ratio).slice(0, limit);
    },

    // 16. Recent trending videos
    getRecentTrendingVideos: async (days = 30) => {
        const Video = getVideoModel();
        const date = new Date();
        date.setDate(date.getDate() - days);
        return await Video.find({ trending_date: { $gte: date } }).limit(20);
    },

    // 17. Category popularity
    getCategoryPopularity: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: { 
                _id: "$category_id", 
                count: { $sum: 1 },
                avgViews: { $avg: "$views" }
            }},
            { $sort: { count: -1 } }
        ]);
    },

    // 18. Search videos by title
    searchVideos: async (searchTerm) => {
        const Video = getVideoModel();
        return await Video.find({ 
            title: { $regex: searchTerm, $options: 'i' } 
        }).limit(20);
    },

    // 19. Videos by view range
    getVideosByViewRange: async (minViews, maxViews) => {
        const Video = getVideoModel();
        return await Video.find({ 
            views: { $gte: minViews, $lte: maxViews } 
        }).limit(20);
    },

    // 20. Statistics summary
    getStatisticsSummary: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: {
                _id: null,
                totalVideos: { $sum: 1 },
                totalViews: { $sum: "$views" },
                totalLikes: { $sum: "$likes" },
                totalComments: { $sum: "$comment_count" },
                avgEngagement: { $avg: "$engagement_ratio" },
                avgViews: { $avg: "$views" },
                avgLikes: { $avg: "$likes" }
            }}
        ]);
    },

    // 21. Top videos by comments
    getTopVideosByComments: async (limit = 10) => {
        const Video = getVideoModel();
        return await Video.find().sort({ comment_count: -1 }).limit(limit);
    },

    // 22. Country performance comparison
    getCountryPerformance: async () => {
        const Video = getVideoModel();
        return await Video.aggregate([
            { $group: {
                _id: "$country",
                avgViews: { $avg: "$views" },
                avgLikes: { $avg: "$likes" },
                totalVideos: { $sum: 1 }
            }},
            { $sort: { avgViews: -1 } }
        ]);
    }
};

module.exports = { queries };