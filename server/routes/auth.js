const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER
router.post('/register', async (req, res) => {
    try {
        // 1. Check if user exists
        const existingUser = await User.findOne({ username: req.body.username });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        // 2. Hash the password (encrypt it)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        // 3. Save new user
        const newUser = new User({
            username: req.body.username,
            password: hashedPassword
        });
        await newUser.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        res.status(500).json(err);
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        // 1. Find user
        const user = await User.findOne({ username: req.body.username });
        if (!user) return res.status(404).json({ message: "User not found" });

        // 2. Check password
        const validPassword = await bcrypt.compare(req.body.password, user.password);
        if (!validPassword) return res.status(400).json({ message: "Wrong password" });

        // 3. Create Token (The Key Card)
        const token = jwt.sign({ _id: user._id }, "SECRET_KEY_123");
        
        // 4. Send back the token and username
        res.json({ token, username: user.username });
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;