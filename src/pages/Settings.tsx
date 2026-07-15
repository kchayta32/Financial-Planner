import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, Check, Moon, Sun, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import PageTransition from '@/components/ui/PageTransition';
import { useTranslation, languages } from '@/i18n';
import { useTheme } from '@/context/ThemeContext';

const Settings: React.FC = () => {
    const navigate = useNavigate();
    const { language, setLanguage, t } = useTranslation();
    const { toggleTheme, isDark } = useTheme();

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-slate-600 to-slate-800 dark:from-slate-800 dark:to-slate-900 px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
                {/* Animated background */}
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="max-w-5xl mx-auto relative z-10">
                    <motion.button
                        whileHover={{ x: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors mb-6 drop-shadow-md"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">{t('back')}</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -30, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                        className="text-3xl font-bold text-white drop-shadow-lg"
                    >
                        ⚙️ {t('settings')}
                    </motion.h1>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto space-y-6">

                    {/* Theme Selection */}
                    <NeumorphicCard
                        className="dark:bg-slate-800/50 dark:border-slate-700/50"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400">
                                <Palette className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('darkMode')}</h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('selectTheme')}</p>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={toggleTheme}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 border-2 border-transparent hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-300"
                        >
                            <div className="flex items-center gap-4">
                                <motion.div
                                    className={`p-3 rounded-xl ${isDark ? 'bg-indigo-500' : 'bg-amber-400'} text-white shadow-lg`}
                                    animate={{ rotate: isDark ? 0 : 360 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    {isDark ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
                                </motion.div>
                                <div className="text-left">
                                    <span className="font-semibold text-slate-800 dark:text-slate-100 block">
                                        {isDark ? 'โหมดมืด' : 'โหมดสว่าง'}
                                    </span>
                                    <span className="text-sm text-slate-500 dark:text-slate-400">
                                        {isDark ? 'Dark Mode เปิดอยู่' : 'Light Mode เปิดอยู่'}
                                    </span>
                                </div>
                            </div>

                            {/* Toggle Switch */}
                            <div className={`relative w-14 h-8 rounded-full transition-colors duration-300 ${isDark ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                                <motion.div
                                    className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
                                    animate={{ left: isDark ? '30px' : '4px' }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </div>
                        </motion.button>
                    </NeumorphicCard>

                    {/* Language Selection */}
                    <NeumorphicCard
                        className="dark:bg-slate-800/50 dark:border-slate-700/50"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400">
                                <Globe className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('language')}</h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{t('selectLanguage')}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {languages.map((lang, index) => (
                                <motion.button
                                    key={lang.code}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 + index * 0.05 }}
                                    onClick={() => setLanguage(lang.code)}
                                    className={`w-full flex items-center justify-between p-4 rounded-card transition-all duration-200 ${language === lang.code
                                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500 shadow-md'
                                        : 'bg-slate-50 dark:bg-slate-700/50 border-2 border-transparent hover:bg-slate-100 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-2xl">{lang.flag}</span>
                                        <span className={`font-medium ${language === lang.code ? 'text-primary-700 dark:text-primary-300' : 'text-slate-700 dark:text-slate-200'}`}>
                                            {lang.name}
                                        </span>
                                    </div>
                                    {language === lang.code && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="p-1 bg-primary-500 rounded-full text-white"
                                        >
                                            <Check className="w-4 h-4" />
                                        </motion.div>
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </NeumorphicCard>

                    {/* App Version */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-center text-slate-400 dark:text-slate-500 text-sm"
                    >
                        {t('appVersion')}
                    </motion.div>
                </div>
            </div>
        </PageTransition>
    );
};

export default Settings;

