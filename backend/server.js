const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8000;

app.use(cors());
app.use(bodyParser.json());

const authRoutes = require('./routes/auth');
const libraryRoutes = require('./routes/library');

app.use('/api/auth', authRoutes);
app.use('/api/library', libraryRoutes);

app.get('/', (req, res) => {
    res.send('Library Management System API is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
