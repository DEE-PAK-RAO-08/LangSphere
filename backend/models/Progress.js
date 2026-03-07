import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    language: {
        type: String,
        enum: ['tamil', 'telugu', 'hindi', 'kannada', 'english'],
        required: true
    },
    lessonsCompleted: [{
        lessonId: String,
        completedAt: Date,
        score: Number,
        accuracy: Number,
        timeSpent: Number,
        xpEarned: Number
    }],
    wordsLearned: [{
        word: String,
        translation: String,
        learnedAt: Date,
        proficiency: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        }
    }],
    skillLevels: {
        handwriting: { type: Number, default: 0, min: 0, max: 100 },
        pronunciation: { type: Number, default: 0, min: 0, max: 100 },
        vocabulary: { type: Number, default: 0, min: 0, max: 100 },
        culture: { type: Number, default: 0, min: 0, max: 100 },
        listening: { type: Number, default: 0, min: 0, max: 100 },
        reading: { type: Number, default: 0, min: 0, max: 100 }
    },
    currentLevel: {
        type: String,
        enum: ['alphabets', 'vowels', 'consonants', 'words', 'sentences', 'conversations'],
        default: 'alphabets'
    },
    weeklyActivity: [{
        date: Date,
        minutesSpent: Number,
        lessonsCompleted: Number,
        xpEarned: Number
    }],
    totalTimeSpent: {
        type: Number,
        default: 0
    },
    lastPracticeDate: Date
}, {
    timestamps: true
});

// Index for faster queries
progressSchema.index({ user: 1, language: 1 });

export default mongoose.model('Progress', progressSchema);
