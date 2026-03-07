import express from 'express';
import { protect } from './auth.js';
import Progress from '../models/Progress.js';

const router = express.Router();

// @route   GET /api/progress/:language
// @desc    Get user progress for a language
// @access  Private
router.get('/:language', protect, async (req, res) => {
    try {
        const { language } = req.params;

        let progress = await Progress.findOne({
            user: req.user.id,
            language
        });

        if (!progress) {
            // Create new progress if doesn't exist
            progress = await Progress.create({
                user: req.user.id,
                language
            });
        }

        res.json({ success: true, progress });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/progress/lesson
// @desc    Update lesson completion
// @access  Private
router.post('/lesson', protect, async (req, res) => {
    try {
        const { language, lessonId, score, accuracy, timeSpent, xpEarned } = req.body;

        let progress = await Progress.findOne({
            user: req.user.id,
            language
        });

        if (!progress) {
            progress = await Progress.create({
                user: req.user.id,
                language
            });
        }

        progress.lessonsCompleted.push({
            lessonId,
            completedAt: new Date(),
            score,
            accuracy,
            timeSpent,
            xpEarned
        });

        progress.totalTimeSpent += timeSpent;
        progress.lastPracticeDate = new Date();

        await progress.save();

        res.json({ success: true, progress });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/progress/word
// @desc    Add learned word
// @access  Private
router.post('/word', protect, async (req, res) => {
    try {
        const { language, word, translation, proficiency } = req.body;

        let progress = await Progress.findOne({
            user: req.user.id,
            language
        });

        if (!progress) {
            progress = await Progress.create({
                user: req.user.id,
                language
            });
        }

        // Check if word already exists
        const existingWord = progress.wordsLearned.find(w => w.word === word);

        if (existingWord) {
            existingWord.proficiency = proficiency;
        } else {
            progress.wordsLearned.push({
                word,
                translation,
                learnedAt: new Date(),
                proficiency: proficiency || 50
            });
        }

        await progress.save();

        res.json({ success: true, progress });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/progress/skills
// @desc    Update skill levels
// @access  Private
router.put('/skills', protect, async (req, res) => {
    try {
        const { language, skillLevels } = req.body;

        const progress = await Progress.findOneAndUpdate(
            { user: req.user.id, language },
            { skillLevels },
            { new: true, upsert: true }
        );

        res.json({ success: true, progress });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/progress/analytics/:userId
// @desc    Get analytics for parent dashboard
// @access  Private
router.get('/analytics/:userId', protect, async (req, res) => {
    try {
        const { userId } = req.params;

        const allProgress = await Progress.find({ user: userId });

        const analytics = {
            totalTimeSpent: 0,
            totalWordsLearned: 0,
            averageAccuracy: 0,
            skillLevels: {},
            weeklyActivity: [],
            languages: []
        };

        allProgress.forEach(progress => {
            analytics.totalTimeSpent += progress.totalTimeSpent;
            analytics.totalWordsLearned += progress.wordsLearned.length;
            analytics.skillLevels[progress.language] = progress.skillLevels;
            analytics.languages.push(progress.language);

            if (progress.weeklyActivity.length > 0) {
                analytics.weeklyActivity = analytics.weeklyActivity.concat(progress.weeklyActivity);
            }
        });

        res.json({ success: true, analytics });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
