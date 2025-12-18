const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up YouTube Trend Analysis Project...\n');

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
    console.log('📦 Installing dependencies...');
    exec('npm install', { cwd: __dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error(`❌ Error installing dependencies: ${error}`);
            return;
        }
        console.log('✅ Dependencies installed successfully!');
        console.log('\n📋 Next steps:');
        console.log('1. Make sure MongoDB is running');
        console.log('2. Generate sample data: npm run generate-data');
        console.log('3. Start server: npm start');
        console.log('4. Open browser: http://localhost:5000');
    });
} else {
    console.log('✅ Dependencies already installed');
    console.log('\n📋 Next steps:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Generate sample data: npm run generate-data');
    console.log('3. Start server: npm start');
    console.log('4. Open browser: http://localhost:5000');
}