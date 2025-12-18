const mongoose = require('mongoose');
require('dotenv').config();

console.log('🚀 Starting MongoDB data generation...');

// Simple connection without helper
const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube_trends';
    console.log(`Connecting to MongoDB at: ${mongoURI}`);
    
    try {
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB Connected Successfully!');
        return true;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('\n⚠️  Please make sure MongoDB is running:');
        console.log('1. Open Command Prompt as Administrator');
        console.log('2. Run: mongod --dbpath=C:\\data\\db');
        console.log('3. Keep that terminal open');
        process.exit(1);
    }
};

// Define Schema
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

const Video = mongoose.model('Video', videoSchema);

// Generate sample data
const generateData = async () => {
    console.log('📊 Starting data generation...');
    
    // Connect to MongoDB
    await connectDB();
    
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Video.deleteMany({});
    console.log('✅ Database cleared');
    
    // Generate smaller dataset for testing (10,000 records)
    console.log('🎲 Generating 10,000 sample records (fast mode)...');
    
    const countries = ['US', 'GB', 'IN', 'CA', 'AU', 'DE', 'FR', 'JP', 'BR', 'MX'];
    const categories = [1, 2, 10, 15, 17, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30];
    const channels = ['PewDiePie', 'T-Series', 'Cocomelon', 'SET India', '5-Minute Crafts', 
                     'WWE', 'MrBeast', 'Kids Diana Show', 'Like Nastya', 'Movieclips'];
    
    const videos = [];
    const batchSize = 1000;
    const totalRecords = 10000; // 10K for testing
    
    console.log('⏳ Generating data... (this will take a moment)');
    
    for (let i = 0; i < totalRecords; i++) {
        const year = 2020 + Math.floor(Math.random() * 4);
        const month = 1 + Math.floor(Math.random() * 12);
        const day = 1 + Math.floor(Math.random() * 28);
        
        const video = {
            video_id: `video_${i}_${Date.now()}`,
            title: `Trending Video ${i} - ${['Unboxing', 'Tutorial', 'Vlog', 'Music', 'Gaming'][Math.floor(Math.random() * 5)]}`,
            channel_title: channels[Math.floor(Math.random() * channels.length)],
            category_id: categories[Math.floor(Math.random() * categories.length)],
            trending_date: new Date(year, month - 1, day),
            publish_time: new Date(year, month - 1, day - Math.floor(Math.random() * 30)),
            tags: ['trending', 'viral', 'youtube', 'video'].concat(
                Array.from({length: 3}, () => `tag${Math.floor(Math.random() * 50)}`)
            ),
            views: Math.floor(Math.random() * 1000000) + 1000,
            likes: Math.floor(Math.random() * 50000) + 100,
            dislikes: Math.floor(Math.random() * 5000),
            comment_count: Math.floor(Math.random() * 10000),
            comments_disabled: Math.random() > 0.8,
            country: countries[Math.floor(Math.random() * countries.length)],
            duration_sec: Math.floor(Math.random() * 1800) + 60,
            month: month,
            year: year,
            engagement_ratio: (Math.random() * 5).toFixed(2)
        };
        
        videos.push(video);
        
        // Insert in batches
        if (videos.length === batchSize) {
            await Video.insertMany(videos);
            console.log(`✅ Inserted ${i + 1} records...`);
            videos.length = 0;
        }
        
        // Show progress
        if (i % 1000 === 0) {
            const percent = ((i / totalRecords) * 100).toFixed(1);
            console.log(`📈 Progress: ${percent}% (${i}/${totalRecords})`);
        }
    }
    
    // Insert any remaining records
    if (videos.length > 0) {
        await Video.insertMany(videos);
    }
    
    const finalCount = await Video.countDocuments();
    console.log('\n🎉 Data generation completed successfully!');
    console.log(`📊 Total records in database: ${finalCount.toLocaleString()}`);
    console.log('\n🚀 Next steps:');
    console.log('1. Run: npm start');
    console.log('2. Open: http://localhost:5000');
    
    process.exit(0);
};

generateData().catch(console.error);