import express from 'express';
import { protect } from './auth.js';
import User from '../models/User.js';

const router = express.Router();

// @route   GET /api/user/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/user/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const { username, avatar, enrolledLanguages } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { username, avatar, enrolledLanguages },
            { new: true, runValidators: true }
        ).select('-password');

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/user/xp
// @desc    Add XP to user
// @access  Private
router.post('/xp', protect, async (req, res) => {
    try {
        const { amount } = req.body;
        const user = await User.findById(req.user.id);

        user.xp += amount;

        // Level up logic (every 1000 XP = 1 level)
        const newLevel = Math.floor(user.xp / 1000) + 1;
        if (newLevel > user.level) {
            user.level = newLevel;
            user.diamonds += 50; // Bonus diamonds for leveling up
        }

        await user.save();

        res.json({ success: true, xp: user.xp, level: user.level, diamonds: user.diamonds });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/user/diamonds
// @desc    Add/subtract diamonds
// @access  Private
router.post('/diamonds', protect, async (req, res) => {
    try {
        const { amount } = req.body;
        const user = await User.findById(req.user.id);

        user.diamonds += amount;
        if (user.diamonds < 0) user.diamonds = 0;

        await user.save();

        res.json({ success: true, diamonds: user.diamonds });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/user/achievement
// @desc    Add achievement
// @access  Private
router.post('/achievement', protect, async (req, res) => {
    try {
        const { name, icon, description } = req.body;
        const user = await User.findById(req.user.id);

        user.achievements.push({
            name,
            icon,
            description,
            earnedAt: new Date()
        });

        await user.save();

        res.json({ success: true, achievements: user.achievements });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/user/purchase
// @desc    Purchase item from store
// @access  Private
router.post('/purchase', protect, async (req, res) => {
    try {
        const { itemType, itemId, cost } = req.body;
        const user = await User.findById(req.user.id);

        if (user.diamonds < cost) {
            return res.status(400).json({
                success: false,
                message: 'Not enough diamonds'
            });
        }

        user.diamonds -= cost;
        user.inventory.push({
            itemType,
            itemId,
            purchasedAt: new Date()
        });

        await user.save();

        res.json({ success: true, diamonds: user.diamonds, inventory: user.inventory });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
