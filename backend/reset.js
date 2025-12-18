const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔄 Resetting YouTube Trend Analysis Database...\n');

const resetDatabase = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube_trends';
    
    try {
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');
        
        // Drop the database
        await mongoose.connection.db.dropDatabase();
        console.log('✅ Database dropped');
        
        console.log('\n🎉 Database reset complete!');
        console.log('📋 Next steps:');
        console.log('1. Run: npm run generate-data');
        console.log('2. Run: npm start');
        console.log('3. Open: http://localhost:5000');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

resetDatabase();