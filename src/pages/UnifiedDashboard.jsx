import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Pencil, Mic, Gamepad2, BookHeart,
    ShoppingBag, TrendingUp, Sparkles, BarChart3, Clock, Target, Calendar
} from 'lucide-react';

const UnifiedDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [selectedLanguage, setSelectedLanguage] = useState(user?.enrolledLanguages?.[0] || 'tamil');
    const [flyingBird, setFlyingBird] = useState(null);
    const [showAnalytics, setShowAnalytics] = useState(false);

    const [wordOfDay, setWordOfDay] = useState({ word: 'வணக்கம்', meaning: 'Hello', pronunciation: 'Vanakkam' });
    const [storyOfDay, setStoryOfDay] = useState({ title: 'The Clever Crow', preview: 'A thirsty crow finds a clever way...' });

    useEffect(() => {
        const dailyData = {
            tamil: { w: 'அன்பு', m: 'Love', p: 'Anbu', s: 'பொங்கல் பண்டிகை', sp: 'Learn about the harvest festival...' },
            hindi: { w: 'नमस्ते', m: 'Hello', p: 'Namaste', s: 'दिवाली की कहानी', sp: 'A story about the festival of lights...' },
            telugu: { w: 'ప్రేమ', m: 'Love', p: 'Prematho', s: 'సంక్రాంతి వేడుక', sp: 'Celebrating the harvest...' },
            kannada: { w: 'ಪ್ರೀತಿ', m: 'Love', p: 'Preeti', s: 'ದಸರಾ ಹಬ್ಬ', sp: 'The story of Dasara...' },
            malayalam: { w: 'സ്നേഹം', m: 'Love', p: 'Snehithan', s: 'ഓണം വന്നേ', sp: 'The arrival of Onam...' },
            english: { w: 'KINDNESS', m: 'Being friendly and helpful', p: 'Kind-ness', s: 'Lion & Mouse', sp: 'A lesson in helping others...' }
        };

        const current = dailyData[selectedLanguage] || dailyData.english;
        setWordOfDay({ word: current.w, meaning: current.m, pronunciation: current.p });
        setStoryOfDay({ title: current.s, preview: current.sp });
    }, [selectedLanguage]);

    // Mock analytics data
    const analytics = {
        totalTimeSpent: 1250,
        wordsLearned: 156,
        averageAccuracy: 87,
        weeklyConsistency: 6,
        skillLevels: {
            handwriting: 75,
            pronunciation: 82,
            vocabulary: 68
        },
        weeklyActivity: [
            { day: 'Mon', minutes: 45 }, { day: 'Tue', minutes: 60 },
            { day: 'Wed', minutes: 30 }, { day: 'Thu', minutes: 50 },
            { day: 'Fri', minutes: 40 }, { day: 'Sat', minutes: 70 },
            { day: 'Sun', minutes: 55 }
        ]
    };

    const menuItems = [
        { id: 'lessons', icon: BookOpen, label: 'Lessons', color: 'from-green-400 to-emerald-500', path: `/lessons/${selectedLanguage}`, position: { top: '20%', left: '15%' } },
        { id: 'handwriting', icon: Pencil, label: 'Handwriting Tutor', color: 'from-blue-400 to-cyan-500', path: `/handwriting/${selectedLanguage}`, position: { top: '25%', right: '20%' } },
        { id: 'writing', icon: Pencil, label: 'Writing Canvas', color: 'from-purple-400 to-pink-500', path: `/writing-canvas/${selectedLanguage}`, position: { top: '45%', left: '10%' } },
        { id: 'voice', icon: Mic, label: 'Voice Tutor', color: 'from-orange-400 to-red-500', path: `/voice-tutor/${selectedLanguage}`, position: { top: '50%', right: '15%' } },
        { id: 'stories', icon: BookHeart, label: 'Cultural Stories', color: 'from-pink-400 to-rose-500', path: `/stories/${selectedLanguage}`, position: { top: '70%', left: '20%' } },
        { id: 'games', icon: Gamepad2, label: 'Games', color: 'from-yellow-400 to-orange-500', path: `/games/${selectedLanguage}`, position: { top: '75%', right: '25%' } },
        { id: 'store', icon: ShoppingBag, label: 'Epic Store', color: 'from-indigo-400 to-purple-500', path: '/store', position: { bottom: '15%', left: '50%', transform: 'translateX(-50%)' } }
    ];

    const handleMenuClick = (item) => {
        setFlyingBird(item.id);
        setTimeout(() => navigate(item.path), 1200);
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 relative overflow-hidden bg-forest-50">
            {/* Falling Leaves Animation */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(6)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute text-3xl opacity-20"
                        initial={{ y: -100, x: Math.random() * 100 + '%' }}
                        animate={{ y: '110vh', rotate: 360 }}
                        transition={{ duration: 10 + Math.random() * 10, repeat: Infinity, ease: 'linear', delay: i * 2 }}
                    >
                        🍃
                    </motion.div>
                ))}
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-5xl font-bold text-gradient child-font mb-2">
                            Namaste, {user?.username}! 🌳
                        </h1>
                        <p className="text-xl text-gray-700">Level {user?.level || 1} Magical Explorer</p>
                    </motion.div>

                    <div className="flex gap-4">
                        <div className="glass rounded-full p-2 flex gap-2">
                            {user?.enrolledLanguages?.map(lang => (
                                <button
                                    key={lang}
                                    onClick={() => setSelectedLanguage(lang)}
                                    className={`px-6 py-2 rounded-full font-semibold capitalize transition-all ${selectedLanguage === lang
                                        ? 'bg-gradient-to-r from-forest-500 to-forest-600 text-white shadow-lg'
                                        : 'text-gray-700 hover:bg-white/50'
                                        }`}
                                >
                                    {lang}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowAnalytics(!showAnalytics)}
                            className="bg-white/80 hover:bg-white p-4 rounded-full shadow-lg transition-all text-forest-600"
                            title="Toggle Progress"
                        >
                            <BarChart3 className={`w-6 h-6 transition-transform ${showAnalytics ? 'rotate-90' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Stats & Analytics */}
                <AnimatePresence>
                    {showAnalytics && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden mb-12"
                        >
                            <div className="grid md:grid-cols-4 gap-6">
                                <div className="card bg-white/80 border-b-4 border-blue-400 p-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Practice Time</p>
                                        <p className="text-3xl font-bold text-blue-600">{Math.floor(analytics.totalTimeSpent / 60)}h {analytics.totalTimeSpent % 60}m</p>
                                    </div>
                                    <Clock className="w-10 h-10 text-blue-400" />
                                </div>
                                <div className="card bg-white/80 border-b-4 border-green-400 p-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Words Mastered</p>
                                        <p className="text-3xl font-bold text-green-600">{analytics.wordsLearned}</p>
                                    </div>
                                    <Target className="w-10 h-10 text-green-400" />
                                </div>
                                <div className="card bg-white/80 border-b-4 border-purple-400 p-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Avg. Accuracy</p>
                                        <p className="text-3xl font-bold text-purple-600">{analytics.averageAccuracy}%</p>
                                    </div>
                                    <TrendingUp className="w-10 h-10 text-purple-400" />
                                </div>
                                <div className="card bg-white/80 border-b-4 border-orange-400 p-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Weekly Streak</p>
                                        <p className="text-3xl font-bold text-orange-600">{user?.streak?.current || 0} Days</p>
                                    </div>
                                    <Calendar className="w-10 h-10 text-orange-400" />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Daily Engagement Cards */}
                <div className="grid md:grid-cols-2 gap-8 mb-12">
                    <motion.div whileHover={{ y: -5 }} className="card bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-100 flex gap-6 items-center">
                        <div className="bg-yellow-400 p-4 rounded-3xl text-4xl shadow-lg">🔤</div>
                        <div>
                            <h3 className="font-bold text-orange-800 text-lg uppercase tracking-tighter">Word of the Day</h3>
                            <p className="text-3xl font-black text-gray-800">{wordOfDay.word}</p>
                            <p className="text-gray-600 font-medium italic">{wordOfDay.meaning} • {wordOfDay.pronunciation}</p>
                        </div>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="card bg-gradient-to-br from-pink-50 to-purple-50 border-2 border-pink-100 flex gap-6 items-center">
                        <div className="bg-pink-400 p-4 rounded-3xl text-4xl shadow-lg">📖</div>
                        <div className="flex-1">
                            <h3 className="font-bold text-purple-800 text-lg uppercase tracking-tighter">Story of the Day</h3>
                            <p className="text-xl font-bold text-gray-800">{storyOfDay.title}</p>
                            <button onClick={() => navigate('/story/3')} className="text-purple-600 font-black hover:underline text-sm">READ NOW →</button>
                        </div>
                    </motion.div>
                </div>

                {/* The Magical Forest Menu */}
                <div className="relative min-h-[700px] card bg-white/30 backdrop-blur-md border-4 border-white shadow-2xl rounded-[3rem]">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 0.05 }}
                            className="text-[500px]"
                        >
                            🌳
                        </motion.div>
                    </div>

                    {menuItems.map((item, index) => (
                        <motion.div
                            key={item.id}
                            className="absolute"
                            style={item.position}
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', damping: 10, delay: index * 0.1 }}
                        >
                            <motion.button
                                onClick={() => handleMenuClick(item)}
                                whileHover={{ scale: 1.15, rotate: 2 }}
                                whileTap={{ scale: 0.9 }}
                                className="relative group"
                            >
                                <motion.div
                                    animate={flyingBird === item.id ? {
                                        x: [0, 500, 1000],
                                        y: [0, -400, -800],
                                        rotate: [0, 45, 90],
                                        opacity: [1, 1, 0]
                                    } : {}}
                                    transition={{ duration: 1.2, ease: "easeInOut" }}
                                    className="absolute -top-10 left-1/2 -ms-5 text-4xl drop-shadow-lg z-20"
                                >
                                    🐦
                                </motion.div>
                                <div className={`bg-gradient-to-br ${item.color} p-8 rounded-[2.5rem] shadow-2xl transition-all border-4 border-white/50 group-hover:border-white`}>
                                    <item.icon className="w-14 h-14 text-white mb-3" />
                                    <p className="text-white font-black text-xs uppercase tracking-widest">{item.label}</p>
                                </div>
                            </motion.button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UnifiedDashboard;
