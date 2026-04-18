const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

let isConnected = false;

const connectDB = async () => {
    if (isConnected) return;
    await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
};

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
        const { name, email, password } = JSON.parse(event.body || '{}');

        if (!name || !email || !password) {
            return { statusCode: 400, body: JSON.stringify({ error: 'All fields are required' }) };
        }

        const lowerEmail = email.toLowerCase();
        const username = lowerEmail.split('@')[0];

        await connectDB();

        const existingUser = await User.findOne({
            $or: [{ email: lowerEmail }, { username }]
        });

        if (existingUser) {
            return { statusCode: 400, body: JSON.stringify({ error: 'User already exists with this email or username.' }) };
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ name, email: lowerEmail, username, password: hashedPassword, role: 'user' });
        await newUser.save();

        return {
            statusCode: 201,
            body: JSON.stringify({ message: 'Account created successfully!', role: 'user', username })
        };

    } catch (err) {
        console.error('Signup Error:', err);
        return { statusCode: 500, body: JSON.stringify({ error: 'Internal server error. Please try again.' }) };
    }
};
