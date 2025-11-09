/**
 * Simple test server
 */

import express from 'express';

const app = express();
const port = 3001;

app.get('/test', (req, res) => {
    res.json({ message: 'Test server works!' });
});

app.listen(port, () => {
    console.log(`Test server running on port ${port}`);
});
