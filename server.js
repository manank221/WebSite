const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 12000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
    console.log(`Request: ${req.method} ${req.url}`);
    
    // Handle favicon requests
    if (req.url === '/favicon.ico') {
        res.statusCode = 204; // No content
        res.end();
        return;
    }
    
    // Normalize URL to prevent directory traversal attacks
    let filePath = path.normalize(
        path.join(__dirname, req.url === '/' ? 'index.html' : req.url)
    );
    
    // Check if the path is within the current directory
    if (!filePath.startsWith(__dirname)) {
        res.statusCode = 403; // Forbidden
        res.end('Access denied');
        return;
    }
    
    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // File not found
                console.log(`File not found: ${filePath}`);
                fs.readFile(path.join(__dirname, '404.html'), (err, content) => {
                    if (err) {
                        // If 404.html doesn't exist, send a simple 404 message
                        res.statusCode = 404;
                        res.setHeader('Content-Type', 'text/html');
                        res.end('<html><body><h1>404 Not Found</h1><p>The page you requested does not exist.</p></body></html>');
                    } else {
                        res.statusCode = 404;
                        res.setHeader('Content-Type', 'text/html');
                        res.end(content);
                    }
                });
            } else {
                // Server error
                console.error(`Server error: ${err}`);
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/html');
                res.end('<html><body><h1>500 Internal Server Error</h1><p>Something went wrong on the server.</p></body></html>');
            }
        } else {
            // Success
            res.statusCode = 200;
            res.setHeader('Content-Type', contentType);
            
            // Set CORS headers to allow iframe embedding
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
            
            res.end(content);
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(`You can access the website at https://work-1-cfukzfdsfgldziuc.prod-runtime.all-hands.dev`);
});