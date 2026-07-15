import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Calculator, TrendingUp, PiggyBank, Clock } from 'lucide-react';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const inputRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const allCalculators = [
        { id: 'loan', title: 'Loan Calculator', description: 'Calculate monthly payments and interest', path: '/loan', icon: <Calculator className="w-6 h-6" />, iconBg: 'bg-primary-100', iconColor: 'text-primary-600' },
        { id: 'roi', title: 'ROI Calculator', description: 'Calculate return on investment', path: '/roi', icon: <TrendingUp className="w-6 h-6" />, iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
        { id: 'compound', title: 'Compound Interest', description: 'Calculate compound interest over time', path: '/compound', icon: <PiggyBank className="w-6 h-6" />, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
        { id: 'tvm', title: 'TVM Calculator', description: 'Time Value of Money calculations', path: '/tvm', icon: <Clock className="w-6 h-6" />, iconBg: 'bg-cyan-100', iconColor: 'text-cyan-600' },
    ];

    const filteredCalculators = allCalculators.filter(calc =>
        calc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        calc.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const handleSelect = (path: string) => {
        navigate(path);
        setSearchTerm('');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -50, scale: 0.95 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 w-[90%] max-w-lg bg-white rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                        {/* Search Input */}
                        <div className="flex items-center gap-3 p-4 border-b border-slate-100">
                            <Search className="w-5 h-5 text-slate-400" />
                            <input
                                ref={inputRef}
                                type="text"
                                placeholder="Search calculators..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="flex-1 text-lg outline-none placeholder:text-slate-400 text-slate-800"
                            />
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={onClose}
                                className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                            >
                                <X className="w-5 h-5 text-slate-400" />
                            </motion.button>
                        </div>

                        {/* Results */}
                        <div className="max-h-80 overflow-y-auto p-2">
                            {filteredCalculators.length > 0 ? (
                                filteredCalculators.map((calc, index) => (
                                    <motion.button
                                        key={calc.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        onClick={() => handleSelect(calc.path)}
                                        className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left"
                                    >
                                        <div className={`p-3 rounded-card ${calc.iconBg} ${calc.iconColor}`}>
                                            {calc.icon}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-800">{calc.title}</h3>
                                            <p className="text-sm text-slate-500">{calc.description}</p>
                                        </div>
                                    </motion.button>
                                ))
                            ) : (
                                <div className="p-8 text-center text-slate-400">
                                    <p>No calculators found</p>
                                </div>
                            )}
                        </div>

                        {/* Footer Hint */}
                        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-400">Press ESC to close</span>
                            <span className="text-xs text-slate-400">{filteredCalculators.length} results</span>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SearchModal;
