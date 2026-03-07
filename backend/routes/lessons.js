import express from 'express';
import fetch from 'node-fetch';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { protect } from './auth.js';
import Lesson from '../models/Lesson.js';

const router = express.Router();

// @route   GET /api/lessons/tts
// @desc    Get AI Text-to-Speech audio
// @access  Public
router.get('/tts', async (req, res) => {
    try {
        const { text, lang = 'ta' } = req.query;
        if (!text) return res.status(400).json({ message: 'Text is required' });

        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`;

        const response = await fetch(url, {
            headers: {
                'Referer': 'https://translate.google.com/',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!response.ok) throw new Error('Failed to fetch TTS');

        res.set({
            'Content-Type': 'audio/mpeg',
            'Transfer-Encoding': 'chunked'
        });

        response.body.pipe(res);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/lessons/:language
// @desc    Get all lessons for a language
// @access  Private
router.get('/:language', protect, async (req, res) => {
    try {
        const { language } = req.params;
        const { level } = req.query;

        const query = { language };
        if (level) query.level = level;

        const lessons = await Lesson.find(query).sort({ lessonNumber: 1 });

        res.json({ success: true, count: lessons.length, lessons });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/lessons/:language/:id
// @desc    Get single lesson
// @access  Private
router.get('/:language/:id', protect, async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found'
            });
        }

        res.json({ success: true, lesson });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/lessons/chat
// @desc    Chat with AI Tutor (Professional Master)
// @access  Private
router.post('/chat', protect, async (req, res) => {
    try {
        const { message, language = 'tamil', history = [] } = req.body;
        if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

        const apiKey = process.env.GEMINI_API_KEY;
        const isPlaceholder = !apiKey || apiKey.includes('your_gemini_api_key_here') || apiKey.length < 10;

        // --- NEW: Real-Time Translation Bridge (No Hardcoding) ---
        if (isPlaceholder) {
            const msg = message.toLowerCase();

            // Pattern: "How to say [X] in tamil" or just asking a phrase
            // We'll extract the core phrase and use a live translation service
            let phraseToTranslate = message;
            if (msg.includes('how to say')) {
                phraseToTranslate = msg.split('how to say')[1].split('in tamil')[0].trim();
            } else if (msg.includes('what is')) {
                phraseToTranslate = msg.split('what is')[1].split('in tamil')[0].trim();
            }

            try {
                // Use a Free Public Translation Engine for Real-Time Results
                const langCode = language === 'tamil' ? 'ta' : 'en';
                const translateUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${langCode}&dt=t&q=${encodeURIComponent(phraseToTranslate)}`;

                const tResponse = await fetch(translateUrl);
                const tData = await tResponse.json();
                const translatedText = tData[0][0][0];

                return res.json({
                    success: true,
                    reply: `நிச்சயமாக. "${phraseToTranslate}" என்பதைத் தமிழில் இவ்வாறு கூறுவோம்: "${translatedText}". (Certainly. In Tamil, we say "${phraseToTranslate}" as "${translatedText}". I am currently using a real-time translation bridge to assist you.)`
                });
            } catch (error) {
                // Fallback for non-translation queries
                return res.json({
                    success: true,
                    reply: "வணக்கம். நான் உங்கள் தமிழ் ஆசிரியர். புதிய பாடங்களைக் கற்கத் தொடங்கலாமா? (Greetings. I am your Tamil Master. Shall we begin learning new lessons?)"
                });
            }
        }

        // --- REAL AI: Gemini 1.5 Flash (Professional Master Persona) ---
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const context = history.map(h => `${h.role === 'user' ? 'Student' : 'Master'}: ${h.content}`).join('\n');

        const prompt = `You are a PROFESSIONAL, RESPECTFUL, and WISE language master.
        Language: ${language}.
        History: ${context}
        Student's message: "${message}"
        
        Rules:
        1. Maintain a high level of respect (Formal tone).
        2. In Tamil, use formal pronouns like 'நீங்கள்' (You) and 'வாருங்கள்' (Come). 
        3. Provide clear, educational, and structured answers.
        4. No informal slang or excessive emojis. Use only 1 polite emoji if necessary (like 🙏).
        5. Reply in ${language} first, then English in parentheses.`;

        const result = await model.generateContent(prompt);
        res.json({ success: true, reply: result.response.text() });

    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ success: false, message: 'I am contemplating your request, please wait a moment.' });
    }
});

export default router;
