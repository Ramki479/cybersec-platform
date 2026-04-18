const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Reuse DB connection across warm invocations
let isConnected = false;

const connectDB = async () => {
    if (isConnected) return;
    const uri = process.env.MONGODB_URI;
    await mongoose.connect(uri);
    isConnected = true;
};

// Inline User schema (avoids path resolution issues in serverless)
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role:     { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const { username, password } = JSON.parse(event.body || '{}');

        if (!username || !password) {
            return { statusCode: 400, body: JSON.stringify({ error: 'Username and password are required' }) };
        }

        const lowerUsername = username.toLowerCase();

        // Admin demo fallback
        if (lowerUsername === 'admin' && password === 'admin') {
            return { statusCode: 200, body: JSON.stringify({ message: 'Login successful', role: 'admin', username: 'admin' }) };
        }

        await connectDB();

        const user = await User.findOne({
            $or: [{ username: lowerUsername }, { email: lowerUsername }]
        });

        if (!user) {
            return { statusCode: 401, body: JSON.stringify({ error: 'Invalid credentials. Please check your username/email.' }) };
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return { statusCode: 401, body: JSON.stringify({ error: 'Invalid credentials. Incorrect password.' }) };
        }

        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Login successful', role: user.role, username: user.username })
        };

    } catch (err) {
        console.error('Login Error:', err);
        return { statusCode: 500, body: JSON.stringify({ error: 'Internal server error. Please try again.' }) };
    }
};
