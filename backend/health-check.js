const http = require('http');

console.log('🏥 Health Check for YouTube Trend Analysis...\n');

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET',
    timeout: 5000
};

const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        try {
            const jsonData = JSON.parse(data);
            console.log('Response:', jsonData);
            
            if (res.statusCode === 200) {
                console.log('\n✅ Server is healthy and running!');
                process.exit(0);
            } else {
                console.log('\n❌ Server returned error status');
                process.exit(1);
            }
        } catch (error) {
            console.error('Error parsing response:', error.message);
            process.exit(1);
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Cannot connect to server:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure server is running: npm start');
    console.log('2. Check if port 5000 is available');
    console.log('3. Verify MongoDB is running');
    process.exit(1);
});

req.on('timeout', () => {
    console.error('❌ Request timeout - server not responding');
    req.destroy();
    process.exit(1);
});

req.end();