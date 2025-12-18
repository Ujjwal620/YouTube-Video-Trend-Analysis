const mongoose = require('mongoose');
require('dotenv').config();

console.log('🧪 Testing YouTube Trend Analysis Setup...\n');

const testSetup = async () => {
    try {
        // Test MongoDB Connection
        console.log('1. Testing MongoDB Connection...');
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube_trends';
        await mongoose.connect(mongoURI);
        console.log('   ✅ MongoDB Connected');
        
        // Test Database
        console.log('2. Testing Database...');
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log(`   ✅ Database has ${collections.length} collection(s)`);
        
        // Test Video Model
        console.log('3. Testing Data...');
        const Video = mongoose.models.Video || mongoose.model('Video', new mongoose.Schema({}));
        const count = await Video.countDocuments();
        console.log(`   ✅ Found ${count} video records`);
        
        // Test Queries
        console.log('4. Testing Sample Queries...');
        const sample = await Video.findOne();
        console.log(`   ✅ Sample record: ${sample ? 'Found' : 'Not found'}`);
        
        console.log('\n🎉 All tests passed! Your setup is ready.');
        console.log('\n📋 To start:');
        console.log('   npm start');
        console.log('   Then open: http://localhost:5000');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        process.exit(1);
    }
};

testSetup();