import express from 'express';
import { protect } from './auth.js';
import Story from '../models/Story.js';

const router = express.Router();

// @route   GET /api/stories/:language
// @desc    Get all stories for a language
// @access  Private
router.get('/:language', protect, async (req, res) => {
    try {
        const { language } = req.params;
        const { category } = req.query;

        const query = { language };
        if (category) query.category = category;

        const stories = await Story.find(query).sort({ createdAt: -1 });

        res.json({ success: true, count: stories.length, stories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/stories/:language/:id
// @desc    Get single story
// @access  Private
router.get('/:language/:id', protect, async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);

        if (!story) {
            return res.status(404).json({
                success: false,
                message: 'Story not found'
            });
        }

        // Increment read count
        story.readCount += 1;
        await story.save();

        res.json({ success: true, story });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
