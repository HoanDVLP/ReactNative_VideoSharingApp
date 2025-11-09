const express = require('express');
const app = express();
const port = 3001;

app.get('/test', (req, res) => {
    console.log('Request received!');
    res.json({ message: 'Simple test works!' });
});

const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Simple server running on port ${port}`);
});

server.on('listening', () => {
    console.log('Listening event fired');
});

server.on('error', (err) => {
    console.error('Server error:', err);
});

console.log('Script ended');
