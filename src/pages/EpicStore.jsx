import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Diamond, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EpicStore = () => {
    const { user } = useAuth();
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = ['all', 'avatars', 'themes', 'stickers', 'stories', 'lessons'];

    const items = [
        { id: 1, name: 'Cool Avatar 1', category: 'avatars', price: 100, emoji: '😎' },
        { id: 2, name: 'Cool Avatar 2', category: 'avatars', price: 100, emoji: '🤓' },
        { id: 3, name: 'Forest Theme', category: 'themes', price: 200, emoji: '🌳' },
        { id: 4, name: 'Ocean Theme', category: 'themes', price: 200, emoji: '🌊' },
        { id: 5, name: 'Star Stickers', category: 'stickers', price: 50, emoji: '⭐' },
        { id: 6, name: 'Heart Stickers', category: 'stickers', price: 50, emoji: '❤️' },
        { id: 7, name: 'Bonus Story Pack', category: 'stories', price: 150, emoji: '📚' },
        { id: 8, name: 'Advanced Lessons', category: 'lessons', price: 300, emoji: '🎓' },
    ];

    const filteredItems = selectedCategory === 'all'
        ? items
        : items.filter(item => item.category === selectedCategory);

    const handlePurchase = (item) => {
        if (user.diamonds >= item.price) {
            alert(`Purchased ${item.name}! 🎉`);
        } else {
            alert('Not enough diamonds! Keep learning to earn more! 💎');
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-4">
            <div className="max-w-7xl mx-auto">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-bold text-gradient child-font text-center mb-4"
                >
                    🏪 Epic Store
                </motion.h1>

                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white px-6 py-3 rounded-full shadow-lg">
                        <Diamond className="w-6 h-6 fill-white" />
                        <span className="text-2xl font-bold">{user?.diamonds || 0} Diamonds</span>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap justify-center gap-3 mb-8">
                    {categories.map(cat => (
                        <motion.button
                            key={cat}
                            whileHover={{ scale: 1.05 }}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-6 py-3 rounded-full font-semibold capitalize transition-all ${selectedCategory === cat
                                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                                    : 'glass text-gray-700'
                                }`}
                        >
                            {cat}
                        </motion.button>
                    ))}
                </div>

                {/* Items Grid */}
                <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredItems.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ scale: 1.05 }}
                            className="card bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-2xl"
                        >
                            <div className="text-6xl mb-4">{item.emoji}</div>
                            <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <Diamond className="w-5 h-5 text-cyan-500 fill-cyan-500" />
                                <span className="text-2xl font-bold text-cyan-600">{item.price}</span>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handlePurchase(item)}
                                className={`w-full py-3 rounded-xl font-semibold transition-all ${user?.diamonds >= item.price
                                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                                        : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                    }`}
                                disabled={user?.diamonds < item.price}
                            >
                                {user?.diamonds >= item.price ? (
                                    <>
                                        <ShoppingBag className="inline w-5 h-5 mr-2" />
                                        Buy Now
                                    </>
                                ) : (
                                    'Not Enough 💎'
                                )}
                            </motion.button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EpicStore;
