import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
    language: {
        type: String,
        enum: ['tamil', 'telugu', 'hindi', 'kannada', 'malayalam', 'english'],
        required: true
    },
    category: {
        type: String,
        enum: ['festival', 'moral', 'short', 'epic'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    translation: String,
    audio: String,
    coverImage: String,
    newWords: [{
        word: String,
        meaning: String,
        pronunciation: String
    }],
    comprehensionQuestions: [{
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String
    }],
    culturalContext: String,
    xpReward: {
        type: Number,
        default: 30
    },
    diamondReward: {
        type: Number,
        default: 5
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'easy'
    },
    readCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

storySchema.index({ language: 1, category: 1 });

export default mongoose.model('Story', storySchema);
