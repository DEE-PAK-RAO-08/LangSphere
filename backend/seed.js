import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Lesson from './models/Lesson.js';
import Story from './models/Story.js';

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/langsphere');
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

// --- LANGUAGE DATA REPOSITORY ---

const alphabetData = {
    tamil: {
        vowels: ['அ', 'ஆ', 'இ', 'ஈ', 'உ', 'ஊ', 'எ', 'ஏ', 'ஐ', 'ஒ', 'ஓ', 'ஔ'],
        consonants: ['க்', 'ங்', 'ச்', 'ஞ்', 'ட்', 'ண்', 'த்', 'ந்', 'ப்', 'ம்', 'ய்', 'ர்', 'ல்', 'வ்', 'ழ்', 'ள்', 'ற்', 'ன்'],
        nouns: [
            { w: 'அம்மா', m: 'Mother' }, { w: 'அப்பா', m: 'Father' }, { w: 'மரம்', m: 'Tree' }, { w: 'வீடு', m: 'House' },
            { w: 'பள்ளி', m: 'School' }, { w: 'பழம்', m: 'Fruit' }, { w: 'வானம்', m: 'Sky' }, { w: 'மலை', m: 'Mountain' },
            { w: 'காடு', m: 'Forest' }, { w: 'கடல்', m: 'Sea' }, { w: 'மழை', m: 'Rain' }, { w: 'விலங்கு', m: 'Animal' },
            { w: 'புத்தகம்', m: 'Book' }, { w: 'பேனா', m: 'Pen' }, { w: 'பந்து', m: 'Ball' }, { w: 'பெட்டி', m: 'Box' }
        ],
        verbs: [
            { v: 'நட', e: 'Walk' }, { v: 'ஓடு', e: 'Run' }, { v: 'படி', e: 'Read' }, { v: 'எழுது', e: 'Write' },
            { v: 'பாடு', e: 'Sing' }, { v: 'ஆடு', e: 'Dance' }, { v: 'சாப்பிடு', e: 'Eat' }, { v: 'குடி', e: 'Drink' }
        ],
        templates: [
            { s: 'இது ஒரு {n}.', m: 'This is a {e}.' },
            { s: 'அது ஒரு {n}.', m: 'That is a {e}.' },
            { s: 'அவன் {n} {v} கிறான்.', m: 'He is {ve}ing the {e}.' },
            { s: 'எனக்கு {n} பிடிக்கும்.', m: 'I like {e}.' }
        ]
    },
    hindi: {
        vowels: ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः'],
        consonants: ['क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ', 'ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'],
        nouns: [
            { w: 'माँ', m: 'Mother' }, { w: 'पिता', m: 'Father' }, { w: 'पेड़', m: 'Tree' }, { w: 'घर', m: 'House' },
            { w: 'स्कूल', m: 'School' }, { w: 'फल', m: 'Fruit' }, { w: 'आसमान', m: 'Sky' }, { w: 'पहाड़', m: 'Mountain' },
            { w: 'किताब', m: 'Book' }, { w: 'कलम', m: 'Pen' }, { w: 'गेंद', m: 'Ball' }, { w: 'पानी', m: 'Water' }
        ],
        verbs: [
            { v: 'चलना', e: 'Walk' }, { v: 'दौड़ना', e: 'Run' }, { v: 'पढ़ना', e: 'Read' }, { v: 'लिखना', e: 'Write' },
            { v: 'खाना', e: 'Eat' }, { v: 'पीना', e: 'Drink' }
        ],
        templates: [
            { s: 'यह एक {n} है।', m: 'This is a {e}.' },
            { s: 'वह एक {n} है।', m: 'That is a {e}.' },
            { s: 'मुझे {n} पसंद है।', m: 'I like {e}.' },
            { s: 'वह {n} {v} रहा है।', m: 'He is {ve}ing the {e}.' }
        ]
    },
    telugu: {
        vowels: ['అ', 'ఆ', 'ఇ', 'ఈ', 'ఉ', 'ఊ', 'ఋ', 'ౠ', 'ఎ', 'ఏ', 'ఐ', 'ఒ', 'ఓ', 'ఔ', 'అం', 'అః'],
        consonants: ['క', 'ఖ', 'గ', 'ఘ', 'ఙ', 'చ', 'ఛ', 'జ', 'ఝ', 'ఞ', 'ట', 'ఠ', 'డ', 'ఢ', 'ణ', 'త', 'థ', 'ద', 'ధ', 'న', 'ప', 'ఫ', 'బ', 'భ', 'మ', 'య', 'ర', 'ల', 'వ', 'శ', 'ష', 'స', 'హ', 'ళ', 'క్ష', 'ఱ'],
        nouns: [
            { w: 'అమ్మ', m: 'Mother' }, { w: 'నాన్న', m: 'Father' }, { w: 'చెట్టు', m: 'Tree' }, { w: 'ఇల్లు', m: 'House' },
            { w: 'బడి', m: 'School' }, { w: 'పండు', m: 'Fruit' }, { w: 'ఆకాశం', m: 'Sky' }, { w: 'కొండ', m: 'Mountain' }
        ],
        verbs: [
            { v: 'నడవడం', e: 'Walk' }, { v: 'పరుగెత్తడం', e: 'Run' }, { v: 'చదవడం', e: 'Read' }, { v: 'రాయడం', e: 'Write' }
        ],
        templates: [
            { s: 'ఇది ఒక {n}.', m: 'This is a {e}.' },
            { s: 'నాకు {n} ఇష్టం.', m: 'I like {e}.' }
        ]
    },
    kannada: {
        vowels: ['ಅ', 'ಆ', 'ಇ', 'ಈ', 'ಉ', 'ಊ', 'ಋ', 'ಎ', 'ಏ', 'ಐ', 'ಒ', 'ಓ', 'ಔ', 'అం', 'అః'],
        consonants: ['ಕ', 'ಖ', 'ಗ', 'ಘ', 'ಙ', 'ಚ', 'ಛ', 'ಜ', 'ಝ', 'ಞ', 'ಟ', 'ಠ', 'ಡ', 'ಢ', 'ಣ', 'ತ', 'ಥ', 'ದ', 'ಧ', 'ನ', 'ಪ', 'ಫ', 'ಬ', 'ಭ', 'ಮ', 'ಯ', 'ರ', 'ಲ', 'ವ', 'ಶ', 'ಷ', 'ಸ', 'ಹ', 'ಳ'],
        nouns: [
            { w: 'ಅಮ್ಮ', m: 'Mother' }, { w: 'ಅಪ್ಪ', m: 'Father' }, { w: 'ಮರ', m: 'Tree' }, { w: 'ಮನೆ', m: 'House' },
            { w: 'ಶಾಲೆ', m: 'School' }, { w: 'ಹಣ್ಣು', m: 'Fruit' }
        ],
        verbs: [
            { v: 'ನಡೆಯುವುದು', e: 'Walk' }, { v: 'ಓಡುವುದು', e: 'Run' }, { v: 'ಓದುವುದು', e: 'Read' }
        ],
        templates: [
            { s: 'ಇದು ಒಂದು {n}.', m: 'This is a {e}.' },
            { s: 'ನನಗೆ {n} ಬೇಕು.', m: 'I want {e}.' }
        ]
    },
    malayalam: {
        vowels: ['അ', 'ആ', 'ഇ', 'ഈ', 'ഉ', 'ഊ', 'ഋ', 'എ', 'ഏ', 'ഐ', 'ഒ', 'ഓ', 'ഔ', 'അം', 'അഃ'],
        consonants: ['ക', 'ഖ', 'ഗ', 'ഘ', 'ങ', 'ച', 'ഛ', 'ജ', 'ഝ', 'ഞ', 'ട', 'ഠ', 'ഡ', 'ഢ', 'ണ', 'ത', 'ഥ', 'ദ', 'ധ', 'ന', 'പ', 'ഫ', 'ബ', 'ഭ', 'മ', 'യ', 'ര', 'ല', 'വ', 'ശ', 'ഷ', 'സ', 'ഹ', 'ള', 'ഴ', 'റ'],
        nouns: [
            { w: 'അമ്മ', m: 'Mother' }, { w: 'അച്ഛൻ', m: 'Father' }, { w: 'മരം', m: 'Tree' }, { w: 'വീട്', m: 'House' },
            { w: 'സ്കൂൾ', m: 'School' }, { w: 'പഴം', m: 'Fruit' }
        ],
        verbs: [
            { v: 'നടക്കുക', e: 'Walk' }, { v: 'ഓടുക', e: 'Run' }, { v: 'വായിക്കുക', e: 'Read' }
        ],
        templates: [
            { s: 'ഇതൊരു {n} ആണ്.', m: 'This is a {e}.' },
            { s: 'എനിക്ക് {n} ഇഷ്ടമാണ്.', m: 'I like {e}.' }
        ]
    },
    english: {
        vowels: ['A', 'E', 'I', 'O', 'U'],
        consonants: ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'],
        nouns: [
            { w: 'Mother', m: 'Mother' }, { w: 'Father', m: 'Father' }, { w: 'Tree', m: 'Tree' }, { w: 'House', m: 'House' },
            { w: 'School', m: 'School' }, { w: 'Apple', m: 'Apple' }, { w: 'Bird', m: 'Bird' }, { w: 'Book', m: 'Book' },
            { w: 'Water', m: 'Water' }, { w: 'Friend', m: 'Friend' }, { w: 'Sun', m: 'Sun' }, { w: 'Moon', m: 'Moon' }
        ],
        verbs: [
            { v: 'walk', e: 'walk' }, { v: 'run', e: 'run' }, { v: 'read', e: 'read' }, { v: 'write', e: 'write' },
            { v: 'eat', e: 'eat' }, { v: 'sleep', e: 'sleep' }
        ],
        templates: [
            { s: 'This is a {n}.', m: 'This is a {n}.' },
            { s: 'I like {n}.', m: 'I like {n}.' },
            { s: 'I am {v}ing.', m: 'I am {v}ing.' },
            { s: 'The {n} is {v}ing.', m: 'The {n} is {v}ing.' }
        ]
    }
};

const generateBulkLessons = () => {
    const allLessons = [];

    Object.keys(alphabetData).forEach(lang => {
        const data = alphabetData[lang];
        let lessonCounter = 1;

        // 0. Alphabets Overview / English A-Z
        if (lang === 'english') {
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
            letters.forEach(char => {
                allLessons.push({
                    language: lang, level: 'alphabets', lessonNumber: lessonCounter++,
                    title: `English Alphabet: ${char}`,
                    description: `Learn the letter '${char}' of the English alphabet.`,
                    content: {
                        reading: { text: char },
                        writing: [{ character: char }],
                        speaking: [{ phrase: char }]
                    },
                    xpReward: 40, diamondReward: 5
                });
            });
        } else {
            allLessons.push({
                language: lang, level: 'alphabets', lessonNumber: lessonCounter++,
                title: `${lang.toUpperCase()} Alphabet: Mastering the Basics`,
                description: `A complete overview of the ${lang.toUpperCase()} script and structure.`,
                content: { reading: { text: "Welcome to your first step! Today we master the foundations." } },
                xpReward: 100, diamondReward: 20
            });
        }

        // 1. Vowels (Full Set)
        data.vowels.forEach((char, i) => {
            allLessons.push({
                language: lang, level: 'vowels', lessonNumber: lessonCounter++,
                title: `${lang.toUpperCase()} Vowel: ${char}`,
                description: `Learn the shape and pronunciation of '${char}'`,
                content: { reading: { text: char }, writing: [{ character: char }], speaking: [{ phrase: char }] },
                xpReward: 50, diamondReward: 5
            });
        });

        // 2. Consonants (Full Set)
        data.consonants.forEach((char, i) => {
            allLessons.push({
                language: lang, level: 'consonants', lessonNumber: lessonCounter++,
                title: `${lang.toUpperCase()} Consonant: ${char}`,
                description: `Master the basic consonant '${char}'`,
                content: { reading: { text: char }, writing: [{ character: char }], speaking: [{ phrase: char }] },
                xpReward: 60, diamondReward: 8
            });
        });

        // 3. Generators for 300 Words
        for (let i = 0; i < 300; i++) {
            const base = data.nouns[i % data.nouns.length];
            // Simulate variation for learning
            const suffix = i > data.nouns.length ? ` (L${Math.floor(i / 10)})` : '';
            allLessons.push({
                language: lang, level: 'words', lessonNumber: lessonCounter++,
                title: `${lang.toUpperCase()} Vocabulary: ${base.w}${suffix}`,
                description: `Expansion module for '${base.m}'`,
                content: { reading: { text: base.w, translation: base.m } },
                vocabulary: [{ word: base.w, translation: base.m }],
                xpReward: 80, diamondReward: 10
            });
        }

        // 4. Generators for 400 Sentences
        for (let i = 0; i < 400; i++) {
            const noun = data.nouns[i % data.nouns.length];
            const verb = data.verbs[i % data.verbs.length];
            const temp = data.templates[i % data.templates.length];

            const phrase = temp.s.replace('{n}', noun.w).replace('{v}', verb.v);
            const translation = temp.m.replace('{e}', noun.m).replace('{ve}', verb.e.toLowerCase());

            allLessons.push({
                language: lang, level: 'sentences', lessonNumber: lessonCounter++,
                title: `${lang.toUpperCase()} Sentence Builder ${i + 1}`,
                description: `Build complex thoughts: ${translation}`,
                content: {
                    reading: { text: phrase, translation: translation },
                    speaking: [{ phrase: phrase }]
                },
                xpReward: 100, diamondReward: 15
            });
        }
    });

    return allLessons;
};

const storiesData = {
    tamil: [
        { title: 'தமிழர் திருநாள் (Pongal)', category: 'festival', content: 'தைப்பிறந்தால் வழி பிறக்கும்...', emoji: '🎉', difficulty: 'easy' },
        { title: 'புத்திசாலிக் காகம் (Clever Crow)', category: 'short', content: 'ஒரு தாகமுள்ள காகம்...', emoji: '🐦', difficulty: 'easy' },
        { title: 'உத்தம விவசாயி (Honest Farmer)', category: 'moral', content: 'ஒரு ஏழை விவசாயி...', emoji: '🌾', difficulty: 'medium' }
    ],
    hindi: [
        { title: 'दीपावली (Diwali)', category: 'festival', content: 'दिवाली दीपों का त्योहार है...', emoji: '🪔', difficulty: 'easy' },
        { title: 'चतुर कौआ (Clever Crow)', category: 'short', content: 'एक प्यासा कौआ...', emoji: '🐦', difficulty: 'easy' },
        { title: 'ईमानदार लकड़हारा (Honest Woodsman)', category: 'moral', content: 'एक गरीब लकड़हारा...', emoji: '🪓', difficulty: 'medium' }
    ],
    telugu: [
        { title: 'సంక్రాంతి (Sankranti)', category: 'festival', content: 'సంక్రాంతి పెద్ద పండుగ...', emoji: '🪁', difficulty: 'easy' },
        { title: 'తెలివైన కాకి (Clever Crow)', category: 'short', content: 'ఒక దాహం వేసిన కాకి...', emoji: '🐦', difficulty: 'easy' },
        { title: 'మర్యాద రామన్న (Maryada Ramanna)', category: 'moral', content: 'Maryada Ramanna stories...', emoji: '⚖️', difficulty: 'medium' }
    ],
    kannada: [
        { title: 'ದಸರಾ (Dasara)', category: 'festival', content: 'ಮೈಸೂರು ದಸರಾ ವಿಶ್ವಪ್ರಸಿದ್ಧ...', emoji: '🐘', difficulty: 'easy' },
        { title: 'ಜಾಣ ಕಾಗೆ (Clever Crow)', category: 'short', content: 'ಒಂದು ಬಾಯಾರಿದ ಕಾಗೆ...', emoji: '🐦', difficulty: 'easy' },
        { title: 'ತೆನಾಲಿ ರಾಮ (Tenali Rama)', category: 'moral', content: 'Tenali Rama stories...', emoji: '🎭', difficulty: 'medium' }
    ],
    malayalam: [
        { title: 'ഓണം (Onam)', category: 'festival', content: 'കേരളീയരുടെ പ്രിയപ്പെട്ട ആഘോഷമാണ് ഓണം...', emoji: '🌸', difficulty: 'easy' },
        { title: 'ബുദ്ധിമാനായ കാക്ക (Clever Crow)', category: 'short', content: 'ഒരു ദാഹിച്ച കാക്ക...', emoji: '🐦', difficulty: 'easy' },
        { title: 'മാവേലി ചരിതം (Maveli)', category: 'epic', content: 'മഹാബലി ചക്രവർത്തിയുടെ കഥ...', emoji: '👑', difficulty: 'medium' }
    ],
    english: [
        { title: 'The Honest Woodcutter', category: 'moral', content: 'Once there was a poor woodcutter...', emoji: '🪓', difficulty: 'easy' },
        { title: 'The Golden Touch', category: 'epic', content: 'King Midas wished for a golden touch...', emoji: '👑', difficulty: 'medium' },
        { title: 'The Clever Fox', category: 'short', content: 'A hungry fox sees a piece of cheese...', emoji: '🦊', difficulty: 'easy' }
    ]
};

const seedDatabase = async () => {
    try {
        await connectDB();
        await Lesson.deleteMany({});
        await Story.deleteMany({});
        console.log("🧹 Database cleared.");

        const lessons = generateBulkLessons();
        console.log(`🚀 Injecting ${lessons.length} Massive Neural Lessons...`);

        // Chunked insertion to prevent hanging large payloads
        const chunkSize = 200;
        for (let i = 0; i < lessons.length; i += chunkSize) {
            const chunk = lessons.slice(i, i + chunkSize);
            await Lesson.insertMany(chunk);
            console.log(`✅ Progress: ${i + chunk.length}/${lessons.length}`);
        }

        const stories = [];
        Object.keys(storiesData).forEach(lang => {
            storiesData[lang].forEach(s => {
                stories.push({
                    language: lang,
                    ...s,
                    translation: `English translation for ${s.title}`,
                    readCount: 0
                });
            });
        });

        console.log(`📖 Injecting ${stories.length} Cultural Masterpieces...`);
        await Story.insertMany(stories);

        console.log('✨ Mission Complete! Languages context fully restored.');
        process.exit(0);
    } catch (e) {
        console.error('🔥 Seeding Error:', e);
        process.exit(1);
    }
};

seedDatabase();
