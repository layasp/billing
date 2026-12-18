const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');
const Secret = require('./models/Secrets');

const app = express();
app.use(cors()); // Allows your React app (localhost or Vercel) to talk to this API
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// 1. SIGNUP ROUTE
app.post('/api/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Valid email and password (min 6 chars) required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // One-way hash using bcrypt (salt rounds = 10)
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = new User({ email: email.toLowerCase(), passwordHash });
    await newUser.save();

    res.status(201).json({ message: 'Account created! You can now log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error during signup.' });
  }
});

// 2. LOGIN ROUTE
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Compare entered password against the saved hash
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Sign a JWT that expires in 1 hour
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token, email: user.email });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// 3. MIDDLEWARE: Guard that checks the JWT
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info to the request
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

// 4. PROTECTED ROUTE: Returns the secret text ONLY if the token is valid
app.get('/api/secret', requireAuth, (req, res) => {
  res.json({
    secret: process.env.SECRET_MESSAGE,
    unlockedFor: req.user.email,
  });
});

// Helper function to fetch secrets array by user ObjectId
async function getUserSecrets(userId) {
  const doc = await Secret.findOne({ userId });
  return doc ? doc.secret : [];
}

// 4. PROTECTED ROUTE: Returns the user's secrets array from MongoDB
app.get('/api/fetchsecrets', requireAuth, async (req, res) => {
  try {
    const secrets = await getUserSecrets(req.user.userId);
    res.json({
      secrets,
      unlockedFor: req.user.email,
    });
  } catch (err) {
    console.error('Error fetching secrets:', err.message);
    res.status(500).json({ message: 'Server error while fetching secrets.' });
  }
});

// 5. PROTECTED ROUTE: Adds a new secret string to the user's secrets array
app.post('/api/addsecret', requireAuth, async (req, res) => {
  try {
    const { secret } = req.body;
    if (!secret || typeof secret !== 'string' || !secret.trim()) {
      return res.status(400).json({ message: 'Please enter a valid secret.' });
    }

    const updatedDoc = await Secret.findOneAndUpdate(
      { userId: req.user.userId },
      { $push: { secret: secret.trim() } },
      { new: true, upsert: true } // Creates the document if the user doesn't have one yet
    );
    console.log(`Secret added for user ${req.user.email}:`, updatedDoc.secret);
    res.status(201).json({
      message: 'Secret added to your vault!',
      secret: updatedDoc,
    });
  } catch (err) {
    console.error('Error adding secret:', err.message);
    res.status(500).json({ message: 'Server error while saving secret.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));