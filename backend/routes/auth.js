const express = require('express');
const router = express.Router();
const { getData, saveData } = require('../utils');

router.post('/register', (req, res) => {
    const { username, password, role } = req.body;
    const users = getData('users.json');

    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const newUser = {
        id: Date.now().toString(),
        username,
        password, // In a real app, hash this!
        role: role || 'user'
    };

    users.push(newUser);
    saveData('users.json', users);

    res.status(201).json({ message: 'User registered successfully' });
});

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    const users = getData('users.json');

    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Return user info excluding password
    const { password: _, ...userInfo } = user;
    res.json(userInfo);
});

module.exports = router;
