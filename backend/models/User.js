import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please provide a username'],
        unique: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    phone: {
        type: String,
        required: [true, 'Please provide a phone number'],
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        select: false
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true,
        lowercase: true
    },
    avatar: {
        type: String,
        default: 'avatar1.png'
    },
    mode: {
        type: String,
        enum: ['student', 'parent'],
        required: true,
        lowercase: true
    },
    enrolledLanguages: [{
        type: String,
        enum: ['tamil', 'telugu', 'hindi', 'kannada', 'malayalam', 'english'],
        lowercase: true
    }],
    xp: {
        type: Number,
        default: 0
    },
    diamonds: {
        type: Number,
        default: 100
    },
    streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastLoginDate: { type: Date }
    },
    level: {
        type: Number,
        default: 1
    },
    achievements: [{
        name: String,
        icon: String,
        earnedAt: Date,
        description: String
    }],
    inventory: [{
        itemType: String,
        itemId: String,
        purchasedAt: Date
    }],
    children: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Update streak
userSchema.methods.updateStreak = function () {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!this.streak.lastLoginDate) {
        this.streak.current = 1;
        this.streak.lastLoginDate = today;
    } else {
        const lastLogin = new Date(this.streak.lastLoginDate);
        lastLogin.setHours(0, 0, 0, 0);

        const diffTime = today - lastLogin;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        if (diffDays === 1) {
            this.streak.current += 1;
            if (this.streak.current > this.streak.longest) {
                this.streak.longest = this.streak.current;
            }
        } else if (diffDays > 1) {
            this.streak.current = 1;
        }

        this.streak.lastLoginDate = today;
    }

    return this.save();
};

export default mongoose.model('User', userSchema);
