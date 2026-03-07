import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
    language: {
        type: String,
        enum: ['tamil', 'telugu', 'hindi', 'kannada', 'malayalam', 'english'],
        required: true
    },
    level: {
        type: String,
        enum: ['alphabets', 'vowels', 'consonants', 'words', 'sentences', 'conversations'],
        required: true
    },
    lessonNumber: {
        type: Number,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: String,
    content: {
        reading: {
            text: String,
            audio: String,
            translation: String
        },
        writing: [{
            character: String,
            strokes: [{
                startPoint: { x: Number, y: Number },
                endPoint: { x: Number, y: Number },
                controlPoints: [{ x: Number, y: Number }]
            }],
            tracingImage: String
        }],
        speaking: [{
            phrase: String,
            pronunciation: String,
            audio: String
        }],
        listening: [{
            audio: String,
            question: String,
            options: [String],
            correctAnswer: Number
        }]
    },
    quiz: [{
        question: String,
        type: {
            type: String,
            enum: ['multiple-choice', 'fill-blank', 'match', 'true-false']
        },
        options: [String],
        correctAnswer: mongoose.Schema.Types.Mixed,
        explanation: String,
        points: Number
    }],
    vocabulary: [{
        word: String,
        translation: String,
        pronunciation: String,
        example: String,
        audio: String
    }],
    xpReward: {
        type: Number,
        default: 50
    },
    diamondReward: {
        type: Number,
        default: 10
    },
    prerequisites: [String],
    difficulty: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    }
}, {
    timestamps: true
});

// Index for efficient querying
lessonSchema.index({ language: 1, level: 1, lessonNumber: 1 });

export default mongoose.model('Lesson', lessonSchema);
