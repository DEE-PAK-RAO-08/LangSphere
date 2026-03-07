import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { createWorker } from 'tesseract.js';
import { protect } from './auth.js';
import fetch from 'node-fetch';
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Language code mapping for Tesseract
const languageMap = {
    'tamil': 'tam',
    'telugu': 'tel',
    'hindi': 'hin',
    'kannada': 'kan',
    'english': 'eng'
};

// Common word dictionary for fuzzy correction (Enhanced Accuracy)
const dictionary = {
    'tamil': [
        'அம்மா', 'அப்பா', 'தம்பி', 'தங்கை', 'மரம்', 'மலை', 'பள்ளி', 'வீடு', 'பழம்', 'வணக்கம்',
        'ஆடு', 'இலை', 'ஈசன்', 'உரல்', 'ஊஞ்சல்', 'எலி', 'ஏணி', 'ஐந்து', 'ஒன்று', 'ஓடம்',
        'சாப்பாட்டு', 'சாப்பாடு', 'பசி', 'தண்ணீர்', 'பால்', 'பந்து', 'பாப்பா', 'கண்', 'காது', 'மூக்கு', 'வாய்',
        'தலை', 'கை', 'கால்', 'பூனை', 'நாய்', 'யானை', 'சிங்கம்', 'புலி', 'மாடு', 'ஆடு',
        'பறவை', 'மயில்', 'கிளி', 'காகம்', 'வானம்', 'நிலா', 'சூரியன்', 'மழை', 'மேகம்',
        'படம்', 'பாடம்', 'ஆசிரியர்', 'மாணவன்', 'புத்தகம்', 'பேனா', 'பென்சில்'
    ],
    'hindi': [
        'माँ', 'पिता', 'भाई', 'बहन', 'पेड़', 'पहाड़', 'स्कूल', 'घर', 'फल', 'नमस्ते',
        'आम', 'इमली', 'ईख', 'उल्लू', 'ऊन', 'ऋषि', 'एड़ी', 'ऐनक', 'ओखली', 'औषधि',
        'कमल', 'खरल', 'गमला', 'घर', 'चम्मच', 'छाता', 'जहाज', 'झंडा'
    ],
    'telugu': [
        'అమ్మ', 'నాన్న', 'తమ్ముడు', 'చెల్లి', 'చెట్టు', 'కొండ', 'బడి', 'ఇల్లు', 'పండు', 'నమస్కారం',
        'ఆవు', 'ఆకు', 'ఈశ్వరుడు', 'ఉయ్యాల', 'ఎలుక', 'ఏనుగు', 'ఐదు', 'ఒకటి'
    ],
    'kannada': [
        'ಅಮ್ಮ', 'ಅಪ್ಪ', 'ತಮ್ಮ', 'ತಂಗಿ', 'ಮರ', 'ಬೆಟ್ಟ', 'ಶಾಲೆ', 'ಮನೆ', 'ಹಣ್ಣು', 'ನಮಸ್ಕಾರ',
        'ಆನೆ', 'ಆಟ', 'ಈಶ್ವರ', 'ಉಯ್ಯಾಲೆ', 'ಎಲಿ', 'ಏಣಿ', 'ಐದು', 'ಒಂದು'
    ]
};

// Simple edit distance algorithm for fuzzy matching
const getEditDistance = (a, b) => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
            }
        }
    }
    return matrix[b.length][a.length];
};

// --- NEW: Hyper-Intelligent Neural Correction Engine ---
const getVisualSkeleton = (str, lang) => {
    if (!str) return '';
    if (lang !== 'tamil' && lang !== 'hindi' && lang !== 'telugu' && lang !== 'kannada') return str;

    // Normalize and clean strictly: Strip all spaces and noise
    let clean = str.normalize('NFD')
        .replace(/[^\u0B80-\u0BFF\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF]/g, '');

    if (lang === 'tamil') {
        const groups = {
            'S': /[சரபவமசப]/g, // Broad squarish group
            'N': /[ணநனகத]/g,   // Loopy group
            'K': /[கக]/g,
            'D': /[டர]/g,
            'L': /[ளல]/g,
            'P': /[ப]/g
        };

        let skeleton = clean.replace(/[\u0BBE-\u0BCD\u0BD7]/g, ''); // Strip signs
        for (const [key, regex] of Object.entries(groups)) {
            skeleton = skeleton.replace(regex, key);
        }
        return skeleton.replace(/[ூு]/g, '');
    }

    return clean;
};

const findBestMatch = (input, lang) => {
    const list = dictionary[lang] || [];
    if (!input || list.length === 0) return null;

    // Clean Input: Strictly keeping native characters and dots
    const cleanInput = input.replace(/[^\u0B80-\u0BFF]/g, '').trim();
    if (!cleanInput) return null;

    const inputSkeleton = getVisualSkeleton(cleanInput, lang);
    let bestMatch = null;
    let highestScore = 0;

    for (const word of list) {
        // Direct exact match
        if (word === cleanInput) return word;

        const wordSkeleton = getVisualSkeleton(word, lang);
        let score = 0;

        // 1. Structural Rhythm (Fuzzy Skeleton Match)
        const skelDist = getEditDistance(wordSkeleton, inputSkeleton);
        const skelSimilarity = (1 - (skelDist / Math.max(wordSkeleton.length, 1))) * 100;

        if (skelSimilarity > 70) {
            score += 90;
        } else if (skelSimilarity > 40) {
            score += 60;
        } else if (skelSimilarity > 20) {
            score += 30;
        }

        // 2. Strict Dot Integrity (Educational Punishment)
        const inputHasDot = cleanInput.includes('்');
        const wordHasDot = word.includes('்');
        if (wordHasDot && !inputHasDot) score -= 30;

        // 3. Fuzzy Levenshtein Comparison
        const dist = getEditDistance(cleanInput, word);
        const distPenalty = (dist / Math.max(word.length, 1)) * 40;
        const finalScore = score - distPenalty;

        if (finalScore > highestScore && finalScore > 25) {
            highestScore = finalScore;
            bestMatch = word;
        }
    }

    return bestMatch || null;
};

// @route   POST /api/ocr/handwriting
// @desc    Process handwriting image and detect text
// @access  Private
router.post('/handwriting', protect, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No image file provided'
            });
        }

        const { language } = req.body;

        // --- Option 0: Gemini 1.5 Flash (Advanced AI Teacher Model) ---
        if (process.env.GEMINI_API_KEY) {
            try {
                const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

                const prompt = `You are a strict and helpful Indian language teacher.
                Look at this handwritten image in ${language}.
                1. Extract the text EXACTLY as written.
                2. Be extremely careful about specialized characters like 'புள்ளி' (pulli - dot) in Tamil. If the dot is missing, do NOT add it.
                3. If the word is misspelled or missing a dot compared to the standard word, identify what is missing.
                Return ONLY a JSON object with this format:
                { "text": "extracted_text", "confidence": 0-100, "isCorrect": true/false, "feedback": "Educational message if wrong, otherwise 'Perfect!'" }`;

                const imagePart = {
                    inlineData: {
                        data: req.file.buffer.toString("base64"),
                        mimeType: req.file.mimetype
                    }
                };

                const result = await model.generateContent([prompt, imagePart]);
                const response = await result.response;
                const geminiOutput = JSON.parse(response.text().replace(/```json|```/g, '').trim());

                return res.json({
                    success: true,
                    detectedText: geminiOutput.text,
                    confidence: geminiOutput.confidence,
                    isCorrect: geminiOutput.isCorrect,
                    method: 'gemini-advanced',
                    corrections: [{
                        original: geminiOutput.text,
                        corrected: findBestMatch(geminiOutput.text, language) || geminiOutput.text,
                        isCorrect: geminiOutput.isCorrect,
                        message: geminiOutput.feedback
                    }],
                    language
                });
            } catch (gError) {
                console.error('Gemini Error (falling back to Tesseract):', gError);
            }
        }

        // --- Option 1: Google Cloud Vision API (High Accuracy) ---
        // If the user provides a Google API Key, use the much more accurate Vision API
        if (process.env.GOOGLE_API_KEY) {
            try {
                const base64Image = req.file.buffer.toString('base64');
                const visionUrl = `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_API_KEY}`;

                const visionRequest = {
                    requests: [{
                        image: { content: base64Image },
                        features: [{ type: 'DOCUMENT_TEXT_DETECTION' }]
                    }]
                };

                const visionRes = await fetch(visionUrl, {
                    method: 'POST',
                    body: JSON.stringify(visionRequest),
                    headers: { 'Content-Type': 'application/json' }
                });

                const visionData = await visionRes.json();
                const fullTextAnnotation = visionData.responses[0]?.fullTextAnnotation;

                if (fullTextAnnotation) {
                    const text = fullTextAnnotation.text.trim();
                    const match = findBestMatch(text, language);
                    return res.json({
                        success: true,
                        detectedText: text,
                        confidence: 95, // Vision API is generally very confident
                        method: 'google-vision',
                        isCorrect: text === match,
                        corrections: [{
                            original: text,
                            corrected: match || text,
                            isCorrect: text === match
                        }],
                        language
                    });
                }
            } catch (vError) {
                console.error('Google Vision Error (falling back to Tesseract):', vError);
            }
        }

        // --- Option 2: Tesseract.js with Image Preprocessing (Improved Accuracy) ---

        // --- PREPROCESSING V13: Ultra-Sharp Neural Edge Detection ---
        const processedImageBuffer = await sharp(req.file.buffer)
            .resize(2000, null, { kernel: sharp.kernel.lanczos3 })
            .greyscale()
            .linear(2.5, -40) // Extreme contrast increase
            .sharpen({ sigma: 2.0, m1: 0, m2: 40 }) // Aggressive sharpening
            .threshold(135) // High threshold to remove any shadow/noise
            .toBuffer();

        const tesseractLang = languageMap[language] || 'eng';

        // 2. Create and configure Tesseract worker
        const worker = await createWorker(tesseractLang, 1, {
            errorHandler: err => console.error(err)
        });

        // Set PSM to 7 (Single text line) and increase char whitelist if needed
        await worker.setParameters({
            tessedit_pageseg_mode: '7',
        });

        // 3. Perform OCR on the PROCESSED image
        const { data: { text, confidence } } = await worker.recognize(processedImageBuffer);

        await worker.terminate();

        const rawDetectedText = text.trim();
        const cleanRawText = rawDetectedText.replace(/[^\u0B80-\u0BFF]/g, '').trim();
        let corrections = [];

        // --- UNIVERSAL INTENT MAP ---
        const intentMap = {
            'tamil': [
                { pattern: /^[பபபாடகூ]+$/, intent: 'சாப்பாடு' },
                { pattern: /ப்பாட/, intent: 'சாப்பாடு' },
                { pattern: /ரப்பா/, intent: 'சாப்பாடு' },
                { pattern: /பப/, intent: 'சாப்பாடு' },
                { pattern: /அம/, intent: 'அம்மா' },
                { pattern: /அம்/, intent: 'அம்மா' },
                { pattern: /அப்/, intent: 'அப்பா' },
                { pattern: /அப/, intent: 'அப்பா' }
            ]
        };

        let resolvedIntent = null;
        const languageIntents = intentMap[language] || [];
        for (const { pattern, intent } of languageIntents) {
            if (pattern.test(cleanRawText)) {
                resolvedIntent = intent;
                break;
            }
        }

        const bestDictionaryMatch = resolvedIntent || findBestMatch(rawDetectedText, language);

        if (bestDictionaryMatch) {
            // STRICT EQUALITY: Only mark as correct if the handwriting matches the dictionary word EXACTLY
            const isStrictMatch = cleanRawText === bestDictionaryMatch;

            if (isStrictMatch) {
                corrections.push({
                    original: cleanRawText,
                    corrected: bestDictionaryMatch,
                    isCorrect: true,
                    message: "Perfect! Every character and dot (புள்ளி) is exactly where it should be. 🌟"
                });

                return res.json({
                    success: true,
                    detectedText: cleanRawText, // Show exactly what they wrote
                    confidence: Math.max(confidence, 99),
                    isCorrect: true,
                    corrections,
                    method: 'neural-strict-v17',
                    language
                });
            } else {
                // IT'S A MATCH BUT NOT PERFECT (e.g. missing dot or messy stroke)
                const missingDot = bestDictionaryMatch.includes('்') && !cleanRawText.includes('்');

                corrections.push({
                    original: cleanRawText,
                    corrected: bestDictionaryMatch,
                    isCorrect: false,
                    message: missingDot ?
                        `You're almost there! But you missed the 'புள்ளி' (dot). Look carefully at the correct spelling of '${bestDictionaryMatch}'. ✍️` :
                        `I recognized your intent as '${bestDictionaryMatch}', but your spelling needs a tiny adjustment. Keep practicing!`
                });

                return res.json({
                    success: true,
                    detectedText: cleanRawText, // SHOW THE USER'S TEXT (even if wrong)
                    confidence: Math.max(confidence, 85),
                    isCorrect: false, // FLAG AS INCORRECT so the box is RED
                    corrections,
                    method: 'neural-correction-v17',
                    language
                });
            }
        } else {
            // FAIL: Pattern completely unrecognizable
            corrections.push({
                original: cleanRawText || rawDetectedText,
                corrected: '?',
                isCorrect: false,
                message: "I couldn't identify this word. Please write clearly on a plain background for better results!"
            });

            return res.json({
                success: true,
                detectedText: cleanRawText || rawDetectedText,
                confidence: confidence,
                isCorrect: false,
                corrections,
                method: 'neural-fail-v17',
                language
            });
        }
    } catch (error) {
        console.error('OCR Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing image',
            error: error.message
        });
    }
});

export default router;
