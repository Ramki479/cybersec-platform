require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            console.warn("No MONGODB_URI found in .env file. Falling back to local MongoDB for testing...");
        }
        await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/cybersec');
        console.log('MongoDB successfully connected');
    } catch (err) {
        console.error('MongoDB connection error:', err);
    }
};
connectDB();

// Middleware
app.use(cors());
app.use(express.json()); // For parsing application/json

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Catch-all route to serve index.html for unknown routes (helps with client-side routing if any)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Routes

// 1. Payment Endpoint (Stripe Checkout)
app.post('/api/create-checkout-session', async (req, res) => {
    try {
        const { planId, planName, amount, currency } = req.body;

        if (!planId || !amount || !currency) {
            return res.status(400).json({ error: 'Plan details are missing' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: currency.toLowerCase(),
                        product_data: {
                            name: planName || 'CyberSec Course Plan',
                        },
                        unit_amount: Math.round(amount * 100), // Stripe expects amount in cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${req.headers.origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${req.headers.origin}/cancel.html`,
        });

        res.json({ url: session.url });
    } catch (err) {
        console.error("Stripe Error:", err);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

// 2. Login Endpoint
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        const lowerUsername = username.toLowerCase();

        // --- Demo fallback (works even when MongoDB is not connected) ---
        if (lowerUsername === 'admin' && password === 'admin') {
            return res.json({ message: 'Login successful', role: 'admin', username: 'admin' });
        }

        // Check if MongoDB is connected before querying
        if (mongoose.connection.readyState !== 1) {
            // DB not ready — allow any username/password as demo user for testing
            console.warn('MongoDB not connected. Running in demo mode.');
            return res.json({ message: 'Login successful (demo)', role: 'user', username: lowerUsername });
        }

        // Find user by username or email in database
        const user = await User.findOne({
            $or: [{ username: lowerUsername }, { email: lowerUsername }]
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials. Please check your username/email.' });
        }

        // Compare password securely
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
        }

        res.json({ message: 'Login successful', role: user.role, username: user.username });

    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ error: 'Internal server error. Please try again.' });
    }
});

// 3. Signup Endpoint
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const lowerEmail = email.toLowerCase();
        const username = lowerEmail.split('@')[0];

        // Check if MongoDB is connected before querying
        if (mongoose.connection.readyState !== 1) {
            console.warn('MongoDB not connected. Running signup in demo mode.');
            return res.status(201).json({ message: 'Account created (demo mode — database offline)', role: 'user', username });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email: lowerEmail }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User already exists with this email or username.' });
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create and save the new user
        const newUser = new User({
            name,
            email: lowerEmail,
            username,
            password: hashedPassword,
            role: 'user'
        });

        await newUser.save();
        res.status(201).json({ message: 'Account created successfully!', role: 'user', username });

    } catch (err) {
        console.error('Signup Error:', err);
        res.status(500).json({ error: 'Internal server error. Please try again.' });
    }
});


// 4. Catalog Products Endpoint (public product info)
app.get('/api/catalog/products', (req, res) => {
    const products = [
        {
            slug: 'cybersec-platform',
            name: 'Cybersecurity Professional Training',
            description: 'Comprehensive cybersecurity training covering ethical hacking, penetration testing, network defense, cloud security, and security fundamentals. Hands-on labs, expert mentorship, and career support.',
            url: '/',
            isExternal: false,
            badge: 'active',
            tags: ['Ethical Hacking', 'Penetration Testing', 'Network Security', 'Cloud Security', 'Cryptography', 'Threat Hunting'],
            stats: [
                { label: 'Modules', value: '14' },
                { label: 'Students', value: '10k+' },
                { label: 'Placement', value: '95%' }
            ]
        },
        {
            slug: 'cissp-edge',
            name: 'CISSP Certification Prep',
            description: 'Complete CISSP exam preparation with adaptive testing, AI mentor, spaced repetition flashcards, and analytics across all 8 CISSP domains. Achieve your CISSP certification with confidence.',
            url: 'https://github.com/Ramki479/CISSPEdge',
            isExternal: true,
            badge: 'partner',
            tags: ['CISSP', 'Security Management', 'Certification', 'AI-Powered'],
            stats: [
                { label: 'Questions', value: '1000+' },
                { label: 'Domains', value: '8' },
                { label: 'AI Mentor', value: '✓' },
                { label: 'Adaptive Testing', value: '✓' }
            ]
        }
    ];
    res.json(products);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
