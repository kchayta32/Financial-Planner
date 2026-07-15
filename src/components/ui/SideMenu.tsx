import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calculator, TrendingUp, PiggyBank, Wallet, Clock, Home, Settings, History } from 'lucide-react';
import { useTranslation } from '@/i18n';

interface SideMenuProps {
    isOpen: boolean;
    onClose: () => void;
}

const SideMenu: React.FC<SideMenuProps> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const menuItems = [
        { icon: <Home className="w-5 h-5" />, label: 'Dashboard', path: '/' },
        { icon: <Calculator className="w-5 h-5" />, label: t('allCalculators'), path: '/all-calculators' },
        { icon: <History className="w-5 h-5" />, label: t('history'), path: '/history' },
        { icon: <TrendingUp className="w-5 h-5" />, label: t('roiCalculator'), path: '/roi' },
        { icon: <PiggyBank className="w-5 h-5" />, label: t('compoundInterest'), path: '/compound' },
        { icon: <Clock className="w-5 h-5" />, label: t('tvmCalculator'), path: '/tvm' },
        { icon: <Wallet className="w-5 h-5" />, label: t('mortgage'), path: '#', comingSoon: true },
        { icon: <Settings className="w-5 h-5" />, label: t('settings'), path: '/settings' },
    ];

    const handleNavigate = (path: string) => {
        if (path !== '#') {
            navigate(path);
            onClose();
        }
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
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-2xl z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-gradient-primary p-6 flex items-center justify-between relative overflow-hidden">
                            {/* Animated background */}
                            <motion.div
                                className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full"
                                animate={{ scale: [1, 1.3, 1] }}
                                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <div className="flex items-center gap-3 relative z-10">
                                <motion.img
                                    src="/app-icon.png"
                                    alt="App"
                                    className="w-10 h-10 rounded-xl shadow-lg"
                                    whileHover={{ rotate: 10 }}
                                />
                                <h2 className="text-xl font-bold text-slate-800 drop-shadow-md">{t('menu')}</h2>
                            </div>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                whileHover={{ rotate: 90 }}
                                onClick={onClose}
                                className="p-2 rounded-full bg-white/20 text-slate-800 hover:bg-white/30 transition-colors relative z-10"
                            >
                                <X className="w-5 h-5" />
                            </motion.button>
                        </div>

                        {/* Menu Items */}
                        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                            {menuItems.map((item, index) => (
                                <motion.button
                                    key={item.path + item.label}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => handleNavigate(item.path)}
                                    disabled={item.comingSoon}
                                    className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 ${item.comingSoon
                                        ? 'opacity-50 cursor-not-allowed bg-slate-50'
                                        : 'hover:bg-primary-50 hover:shadow-md active:scale-[0.98]'
                                        }`}
                                >
                                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${item.comingSoon ? 'bg-slate-200 text-slate-400' : 'bg-primary-100 text-primary-600'}`}>
                                        {item.icon}
                                    </div>
                                    <span className={`font-medium text-sm flex-1 text-left ${item.comingSoon ? 'text-slate-400' : 'text-slate-700'}`}>
                                        {item.label}
                                    </span>
                                    {item.comingSoon && (
                                        <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-500 rounded-full flex-shrink-0">
                                            Soon
                                        </span>
                                    )}
                                </motion.button>
                            ))}
                        </nav>

                        {/* Footer */}
                        <div className="p-4 border-t border-slate-100">
                            <p className="text-xs text-slate-400 text-center">
                                Financial Planner v1.0
                            </p>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SideMenu;
