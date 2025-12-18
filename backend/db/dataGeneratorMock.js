const fs = require('fs');
const path = require('path');

console.log('🚀 Generating mock data files for frontend...');

// Create mock data for frontend
const mockData = {
    totalVideos: 1250000,
    summary: {
        totalVideos: 1250000,
        totalViews: 8567348921,
        totalLikes: 423567891,
        totalComments: 12345678,
        avgEngagement: 4.8
    },
    topVideos: [
        { title: "Most Viewed Video Ever", channel_title: "MrBeast", views: 98765432, likes: 5432100, country: "US" },
        { title: "Epic Gaming Moments", channel_title: "PewDiePie", views: 87654321, likes: 4321000, country: "GB" },
        { title: "Learn Python in 10 Minutes", channel_title: "ProgrammingWithMosh", views: 76543210, likes: 3210000, country: "IN" },
        { title: "Best Music Mix 2024", channel_title: "T-Series", views: 65432109, likes: 2100000, country: "IN" },
        { title: "Funny Cat Compilation", channel_title: "Funny Animals", views: 54321098, likes: 1000000, country: "US" }
    ],
    topChannels: [
        { _id: "T-Series", videoCount: 12500 },
        { _id: "PewDiePie", videoCount: 9800 },
        { _id: "MrBeast", videoCount: 8500 },
        { _id: "Cocomelon", videoCount: 7200 },
        { _id: "SET India", videoCount: 6800 }
    ],
    yearlyStats: [
        { _id: 2020, totalVideos: 200000, avgViews: 45000, totalViews: 9000000000 },
        { _id: 2021, totalVideos: 300000, avgViews: 52000, totalViews: 15600000000 },
        { _id: 2022, totalVideos: 350000, avgViews: 58000, totalViews: 20300000000 },
        { _id: 2023, totalVideos: 400000, avgViews: 62000, totalViews: 24800000000 }
    ],
    countryDistribution: [
        { _id: "US", count: 350000, avgViews: 65000 },
        { _id: "IN", count: 300000, avgViews: 55000 },
        { _id: "GB", count: 150000, avgViews: 60000 },
        { _id: "CA", count: 100000, avgViews: 58000 },
        { _id: "AU", count: 80000, avgViews: 62000 }
    ],
    monthlyTrend: [
        { month: 1, videoCount: 32000, avgEngagement: 4.5 },
        { month: 2, videoCount: 31000, avgEngagement: 4.6 },
        { month: 3, videoCount: 35000, avgEngagement: 4.8 },
        { month: 4, videoCount: 34000, avgEngagement: 4.7 },
        { month: 5, videoCount: 36000, avgEngagement: 4.9 },
        { month: 6, videoCount: 38000, avgEngagement: 5.0 },
        { month: 7, videoCount: 37000, avgEngagement: 5.1 },
        { month: 8, videoCount: 39000, avgEngagement: 5.2 },
        { month: 9, videoCount: 41000, avgEngagement: 5.3 },
        { month: 10, videoCount: 40000, avgEngagement: 5.2 },
        { month: 11, videoCount: 42000, avgEngagement: 5.1 },
        { month: 12, videoCount: 43000, avgEngagement: 5.0 }
    ]
};

// Save mock data to files
const mockDir = path.join(__dirname, '../mock-data');
if (!fs.existsSync(mockDir)) {
    fs.mkdirSync(mockDir, { recursive: true });
}

fs.writeFileSync(
    path.join(mockDir, 'mockData.json'),
    JSON.stringify(mockData, null, 2)
);

console.log('✅ Mock data generated successfully!');
console.log('📁 Location: backend/mock-data/mockData.json');
console.log('\n⚠️  Note: Running in mock mode without MongoDB');
console.log('📋 Start server with: npm run start-mock');