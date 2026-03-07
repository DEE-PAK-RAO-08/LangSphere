import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, CheckCircle, XCircle, Sparkles, Volume2, Trash2, Zap, Search, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const HandwritingTutor = () => {
    const navigate = useNavigate();
    const { language: urlLanguage } = useParams();
    const { API_URL, user } = useAuth();
    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [language, setLanguage] = useState(urlLanguage || user?.enrolledLanguages?.[0] || 'tamil');
    const fileInputRef = useRef(null);

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
            setResult(null);
        }
    };

    const handleUpload = async () => {
        if (!selectedImage) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('image', selectedImage);
        formData.append('language', language);

        try {
            const response = await axios.post(`${API_URL}/ocr/handwriting`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(response.data);
        } catch (error) {
            console.error('Upload error:', error);
            // alert('Error processing image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSpeak = (text) => {
        if (!text) return;
        const utterance = new SpeechSynthesisUtterance(text);
        const localeMap = { tamil: 'ta-IN', hindi: 'hi-IN', telugu: 'te-IN', kannada: 'kn-IN', malayalam: 'ml-IN', english: 'en-US' };
        utterance.lang = localeMap[language] || 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    const discardImage = () => {
        setPreview(null);
        setSelectedImage(null);
        setResult(null);
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 forest-bg">
            <div className="max-w-7xl mx-auto">
                {/* Dashboard Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-forest-500 p-3 rounded-2xl shadow-lg">
                            <Search className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-gray-800 tracking-tight">AI Handwriting Scanner</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Language</span>
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="bg-white/50 border-none text-xs font-bold text-forest-600 rounded-lg px-2 py-1 outline-none cursor-pointer"
                                >
                                    {user?.enrolledLanguages?.map(lang => (
                                        <option key={lang} value={lang}>{lang.charAt(0).toUpperCase() + lang.slice(1)}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={discardImage}
                            className="px-8 py-3 rounded-2xl border-2 border-forest-200 text-forest-600 font-bold hover:bg-forest-50 transition-all flex items-center gap-2"
                        >
                            <Trash2 className="w-5 h-5" />
                            Discard
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleUpload}
                            disabled={loading || !selectedImage}
                            className="px-10 py-3 rounded-2xl bg-gradient-to-r from-forest-500 to-forest-600 text-white font-bold shadow-xl disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading ? <div className="spinner w-5 h-5 border-white"></div> : <Sparkles className="w-5 h-5" />}
                            Analyze Handwriting
                        </motion.button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* Left Panel: Scanning View */}
                    <div className="lg:col-span-8 space-y-6">
                        <motion.div
                            className="card p-4 min-h-[500px] flex items-center justify-center relative overflow-hidden bg-white/40 border-4 border-white"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            {!preview ? (
                                <div className="text-center">
                                    <div className="w-24 h-24 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-6 text-forest-500">
                                        <Upload className="w-10 h-10" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-700 mb-2">Initialize Scanner</h3>
                                    <p className="text-gray-500 mb-8 max-w-sm mx-auto">Upload a photo of your handwritten text to begin the neural decomposition process.</p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageSelect}
                                        className="hidden"
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="btn-primary py-4 px-10 text-lg shadow-2xl"
                                    >
                                        Choose Handwriting File
                                    </button>
                                </div>
                            ) : (
                                <div className="grid md:grid-cols-2 gap-4 w-full h-full p-2">
                                    {/* Original View */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Optical Sensor View</label>
                                        <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-white shadow-lg">
                                            <img src={preview} className="w-full h-full object-contain bg-gray-100" />
                                            <div className="absolute top-4 right-4 bg-white/80 p-2 rounded-full backdrop-blur-md">
                                                <Search className="w-4 h-4 text-forest-500" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Neural Path View */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Neural Path Decomposition</label>
                                        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border-2 border-slate-700 shadow-2xl flex items-center justify-center">
                                            {loading ? (
                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="w-12 h-12 border-4 border-forest-500 border-t-transparent rounded-full animate-spin"></div>
                                                    <span className="text-xs font-bold text-forest-400 uppercase tracking-widest">Scanning...</span>
                                                </div>
                                            ) : (
                                                <div className="relative w-full h-full p-6">
                                                    {/* Simulated Binarized Filter */}
                                                    <img src={preview} className="w-full h-full object-contain filter invert brightness-200 contrast-200 grayscale opacity-80" />

                                                    {loading && (
                                                        <motion.div
                                                            className="absolute left-0 right-0 h-1 bg-forest-500/50 shadow-[0_0_15px_rgba(34,197,94,0.8)] z-30"
                                                            animate={{ top: ['0%', '100%', '0%'] }}
                                                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                                        />
                                                    )}

                                                    <motion.div
                                                        className="absolute inset-0 bg-gradient-to-t from-forest-500/20 to-transparent pointer-events-none"
                                                        animate={{ opacity: [0.1, 0.3, 0.1] }}
                                                        transition={{ duration: 1.5, repeat: Infinity }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Right Panel: Deep-Scan Report */}
                    <div className="lg:col-span-4">
                        <motion.div
                            className="card h-full bg-white/60 border-4 border-white shadow-2xl overflow-hidden flex flex-col"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <div className="p-6 border-b border-white">
                                <h2 className="text-xl font-black text-gray-800 tracking-tight flex items-center gap-2">
                                    <ShieldCheck className="w-6 h-6 text-forest-500" />
                                    Deep-Scan Report
                                </h2>
                            </div>

                            <div className="flex-1 p-6 space-y-8">
                                {/* Result Field */}
                                {!result ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-20 grayscale opacity-50">
                                        <Zap className="w-16 h-16 text-gray-400" />
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest leading-relaxed">System Idle<br />Waiting for Neural Input</p>
                                    </div>
                                ) : (
                                    <div className="space-y-8 h-full flex flex-col">
                                        {/* Detected Text Box */}
                                        <div className="bg-white rounded-[2rem] p-6 shadow-inner border border-gray-100 flex flex-col gap-6">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Detected Text</span>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    onClick={() => handleSpeak(result.detectedText)}
                                                    className="p-3 bg-forest-50 rounded-full text-forest-600 shadow-sm"
                                                >
                                                    <Volume2 className="w-5 h-5" />
                                                </motion.button>
                                            </div>
                                            <div className={`text-4xl font-bold text-center child-font mb-4 ${result.isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                                                {result.detectedText}
                                            </div>
                                            <div className="flex justify-between items-center border-t pt-4">
                                                <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">Confidence</span>
                                                <span className={`text-sm font-black ${result.isCorrect ? 'text-green-500' : 'text-orange-500'}`}>
                                                    {Math.round(result.confidence)}%
                                                </span>
                                            </div>
                                        </div>

                                        {/* Correction Log */}
                                        <div className="flex-1">
                                            <span className="text-[10px] font-black text-forest-300 uppercase tracking-[0.2em] mb-4 block">Correction Log:</span>
                                            <div className="space-y-3">
                                                {result.corrections?.map((c, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${c.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-100'}`}
                                                    >
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className={`font-bold ${c.isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                                                                    {c.original}
                                                                </span>
                                                                {!c.isCorrect && (
                                                                    <>
                                                                        <ArrowRight className="w-3 h-3 text-red-400" />
                                                                        <span className="font-black text-green-700 underline underline-offset-4 decoration-2">
                                                                            {c.corrected}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                            {c.message && (
                                                                <p className="text-[10px] text-gray-500 mt-1 italic leading-tight max-w-[200px] font-medium">💡 {c.message}</p>
                                                            )}
                                                        </div>
                                                        {c.isCorrect ? <CheckCircle className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-400" />}
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Final Action */}
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => navigate('/dashboard')}
                                            className="w-full py-5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-[2rem] font-black text-lg shadow-xl mt-auto"
                                        >
                                            Mission Complete 🎉
                                        </motion.button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Floating Navigation Breadbrumb */}
            <div className="fixed bottom-6 left-1/2 -translateX-1/2 z-50">
                <div className="glass px-6 py-3 rounded-full shadow-2xl border-2 border-white flex items-center gap-4">
                    <button onClick={() => navigate('/dashboard')} className="text-sm font-black text-gray-700 hover:text-forest-600 transition-colors">DASHBOARD</button>
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                    <span className="text-sm font-bold text-forest-600 tracking-widest uppercase">Scanner Active</span>
                </div>
            </div>
        </div>
    );
};

export default HandwritingTutor;

// Helper icons needed for the premium design
const ArrowRight = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
);
