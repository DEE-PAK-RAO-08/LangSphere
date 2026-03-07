import React, { useRef, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eraser, RotateCcw, Play, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const WritingCanvas = () => {
    const { language: urlLanguage } = useParams();
    const { user } = useAuth();
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
    const [letters, setLetters] = useState([
        { char: 'அ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250], [150, 200], [300, 200]] }
    ]);

    useEffect(() => {
        const lang = urlLanguage || user?.enrolledLanguages?.[0] || 'tamil';
        const canvasData = {
            tamil: [
                { char: 'அ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250], [150, 200], [300, 200]] },
                { char: 'ஆ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250], [150, 200], [350, 200], [350, 300]] }
            ],
            hindi: [
                { char: 'अ', strokes: [[100, 100], [200, 100], [200, 200], [100, 200], [100, 300], [200, 300]] },
                { char: 'आ', strokes: [[100, 100], [200, 100], [200, 300], [300, 100], [300, 300]] }
            ],
            telugu: [
                { char: 'అ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250]] },
                { char: 'ఆ', strokes: [[150, 150], [300, 150], [300, 300], [150, 300]] }
            ],
            kannada: [
                { char: 'ಅ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250]] },
                { char: 'ಆ', strokes: [[150, 150], [300, 150], [300, 300], [150, 300]] }
            ],
            malayalam: [
                { char: 'അ', strokes: [[150, 150], [250, 150], [250, 250], [150, 250]] },
                { char: 'ആ', strokes: [[150, 150], [300, 150], [300, 300], [150, 300]] }
            ]
        };
        setLetters(canvasData[lang] || canvasData.tamil);
        setCurrentLetterIndex(0);
    }, [user]);

    const currentLetter = letters[currentLetterIndex]?.char || '?';
    const [feedback, setFeedback] = useState('');
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#22c55e';
        }
    }, []);

    const getCoordinates = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();

        // Get client coordinates (mouse or touch)
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        // Calculate scaling factor between visual size and internal buffer size
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e) => {
        if (isAnimating) return;
        setIsDrawing(true);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Re-apply styles ensures consistency
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#22c55e';

        const { x, y } = getCoordinates(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const draw = (e) => {
        if (!isDrawing || isAnimating) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const { x, y } = getCoordinates(e);
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        if (feedback === '') setFeedback('Great stroke! Keep going! ✨');
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setFeedback('');
    };

    const handleShowAnimation = async () => {
        if (isAnimating) return;
        setIsAnimating(true);
        clearCanvas();
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const strokes = letters[currentLetterIndex].strokes;

        setFeedback('Watch carefully... 📽️');

        ctx.beginPath();
        ctx.strokeStyle = '#a855f7'; // Animation uses secondary color

        for (let i = 0; i < strokes.length; i++) {
            const [x, y] = strokes[i];
            if (i === 0) ctx.moveTo(x, y);
            else {
                // Animate line to next point
                const prevX = strokes[i - 1][0];
                const prevY = strokes[i - 1][1];
                for (let t = 0; t <= 1; t += 0.05) {
                    ctx.lineTo(prevX + (x - prevX) * t, prevY + (y - prevY) * t);
                    ctx.stroke();
                    await new Promise(r => setTimeout(r, 20));
                }
            }
        }

        setIsAnimating(false);
        setFeedback('Now your turn! Try to trace it! ✍️');
        ctx.strokeStyle = '#22c55e'; // Reset to primary color
    };

    const handleNextLetter = () => {
        setCurrentLetterIndex((prev) => (prev + 1) % letters.length);
        clearCanvas();
    };

    const handleReplay = () => {
        handleShowAnimation();
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-4">
            <div className="max-w-6xl mx-auto">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-bold text-gradient child-font text-center mb-8"
                >
                    ✏️ Writing Canvas
                </motion.h1>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Letter Display */}
                    <div className="card text-center">
                        <h2 className="text-xl font-bold mb-4">Practice This Letter:</h2>
                        <div className="text-9xl font-bold text-forest-600 mb-4">{currentLetter}</div>
                        <div className="space-y-2">
                            <button
                                onClick={handleShowAnimation}
                                className="btn-primary w-full flex items-center justify-center gap-2"
                            >
                                <Play className="w-5 h-5" />
                                Show Animation
                            </button>
                            <button
                                onClick={handleNextLetter}
                                className="btn-secondary w-full flex items-center justify-center gap-2"
                            >
                                <ArrowRight className="w-5 h-5" />
                                Next Letter
                            </button>
                        </div>
                    </div>

                    {/* Canvas */}
                    <div className="md:col-span-2 card">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold">Draw Here:</h2>
                            <div className="flex gap-2">
                                <button onClick={clearCanvas} className="btn-secondary flex items-center gap-2">
                                    <Eraser className="w-5 h-5" />
                                    Clear
                                </button>
                                <button
                                    onClick={handleReplay}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    <RotateCcw className="w-5 h-5" />
                                    Replay
                                </button>
                            </div>
                        </div>

                        <canvas
                            ref={canvasRef}
                            width={600}
                            height={400}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            className="w-full border-4 border-forest-300 rounded-xl bg-white cursor-crosshair"
                            style={{ touchAction: 'none' }}
                        />

                        {feedback && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 bg-green-100 border-2 border-green-400 text-green-800 p-4 rounded-xl text-center font-bold"
                            >
                                {feedback}
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WritingCanvas;
