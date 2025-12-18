const mongoose = require('mongoose');
require('dotenv').config();

console.log('🧪 Testing MongoDB Connection...\n');

const testConnection = async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube_trends';
    
    console.log('📡 Connection Details:');
    console.log(`   URI: ${mongoURI}`);
    console.log(`   Database: youtube_trends`);
    console.log(`   Port: 27017`);
    console.log('');
    
    try {
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
        });
        
        console.log('✅ SUCCESS: MongoDB Connected!');
        console.log('');
        
        // List databases
        const adminDb = mongoose.connection.db.admin();
        const dbList = await adminDb.listDatabases();
        
        console.log('📁 Available Databases:');
        dbList.databases.forEach(db => {
            console.log(`   - ${db.name} (${db.sizeOnDisk} bytes)`);
        });
        
        console.log('');
        console.log('🎉 MongoDB is ready to use!');
        console.log('📋 Next: Run "npm run generate-data"');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ ERROR: Failed to connect to MongoDB');
        console.error(`   Message: ${error.message}`);
        console.log('');
        console.log('🔧 Troubleshooting Steps:');
        console.log('   1. Make sure MongoDB is installed');
        console.log('   2. Start MongoDB: mongod --dbpath=C:\\data\\db');
        console.log('   3. Keep MongoDB running in separate terminal');
        console.log('   4. Try again');
        
        process.exit(1);
    }
};

testConnection();