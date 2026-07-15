import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, TrendingUp, PiggyBank, Wallet, Search, Menu, Clock, ArrowLeft, History, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import PageTransition from '@/components/ui/PageTransition';
import SideMenu from '@/components/ui/SideMenu';
import SearchModal from '@/components/ui/SearchModal';
import DashboardWidgets from '@/components/DashboardWidgets';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/context/ThemeContext';

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { isDark, toggleTheme } = useTheme();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const sections = [
        {
            title: t('investmentTools'),
            description: t('investmentToolsDesc'),
            colorClass: "text-emerald-600",
            calculators: [
                {
                    id: 'roi',
                    title: t('roiCalculator'),
                    description: t('roiCalculatorDesc'),
                    icon: <TrendingUp className="w-8 h-8" />,
                    path: '/roi',
                    iconBg: 'bg-emerald-100',
                    iconColor: 'text-emerald-600',
                },
                {
                    id: 'compound',
                    title: t('compoundInterest'),
                    description: t('compoundInterestDesc'),
                    icon: <PiggyBank className="w-8 h-8" />,
                    path: '/compound',
                    iconBg: 'bg-violet-100',
                    iconColor: 'text-violet-600',
                },
            ]
        },
        {
            title: t('loansDebt'),
            description: t('loansDebtDesc'),
            colorClass: "text-primary-600",
            calculators: [
                {
                    id: 'loan',
                    title: t('loanCalculator'),
                    description: t('loanCalculatorDesc'),
                    icon: <Calculator className="w-8 h-8" />,
                    path: '/loan',
                    iconBg: 'bg-primary-100',
                    iconColor: 'text-primary-600',
                },
                {
                    id: 'tvm',
                    title: t('tvmCalculator'),
                    description: t('tvmCalculatorDesc'),
                    icon: <Clock className="w-8 h-8" />,
                    path: '/tvm',
                    iconBg: 'bg-cyan-100',
                    iconColor: 'text-cyan-600',
                },
                {
                    id: 'mortgage',
                    title: t('mortgage'),
                    description: t('mortgageDesc'),
                    icon: <Wallet className="w-8 h-8" />,
                    path: '#',
                    iconBg: 'bg-sky-100',
                    iconColor: 'text-sky-600',
                    comingSoon: true,
                },
            ]
        },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.08 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Side Menu */}
            <SideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            {/* Search Modal */}
            <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

            {/* Header */}
            <div className="bg-gradient-header px-6 pt-12 pb-24 rounded-b-[32px] shadow-glass-lg overflow-hidden relative">
                {/* Animated background circles */}
                <motion.div
                    className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                    className="absolute -bottom-32 -left-16 w-48 h-48 bg-white/5 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                />

                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1, rotate: 90 }}
                                onClick={() => setIsMenuOpen(true)}
                                className="p-3 rounded-full bg-white/20 text-slate-800 hover:bg-white/30 transition-all shadow-lg backdrop-blur-sm"
                            >
                                <Menu className="w-6 h-6" />
                            </motion.button>

                            {/* Dark Mode Toggle */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1 }}
                                onClick={toggleTheme}
                                className="p-3 rounded-full bg-white/20 text-slate-800 hover:bg-white/30 transition-all shadow-lg backdrop-blur-sm"
                            >
                                <motion.div
                                    animate={{ rotate: isDark ? 0 : 360 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    {isDark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                                </motion.div>
                            </motion.button>
                        </div>

                        {/* App Icon */}
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 15 }}
                            className="absolute left-1/2 -translate-x-1/2"
                        >
                            <motion.img
                                src="/app-icon.png"
                                alt="App Icon"
                                className="w-16 h-16 rounded-2xl shadow-xl border-2 border-white/30"
                                whileHover={{ scale: 1.1, rotate: 10 }}
                                animate={{ y: [0, -5, 0] }}
                                transition={{ y: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
                            />
                        </motion.div>

                        <div className="flex items-center gap-2">
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1 }}
                                onClick={() => navigate('/history')}
                                className="p-3 rounded-full bg-white/20 text-slate-800 hover:bg-white/30 transition-all shadow-lg backdrop-blur-sm"
                            >
                                <History className="w-6 h-6" />
                            </motion.button>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1 }}
                                onClick={() => setIsSearchOpen(true)}
                                className="p-3 rounded-full bg-white/20 text-slate-800 hover:bg-white/30 transition-all shadow-lg backdrop-blur-sm"
                            >
                                <Search className="w-6 h-6" />
                            </motion.button>
                        </div>
                    </div>

                    <motion.h1
                        initial={{ opacity: 0, y: -30, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.3, type: "spring" }}
                        className="text-3xl md:text-4xl font-bold text-slate-800 mb-3 text-center drop-shadow-lg"
                    >
                        {t('appName')}
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="text-slate-700 text-base md:text-lg text-center drop-shadow-md"
                    >
                        {t('appTagline')}
                    </motion.p>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-16 pb-12">
                <div className="max-w-6xl mx-auto space-y-8">
                    {/* Dashboard Widgets */}
                    <DashboardWidgets className="mb-6" />

                    {sections.map((section, sectionIdx) => (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + (sectionIdx * 0.15) }}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className={`text-lg font-bold ${section.colorClass}`}>{section.title}</h2>
                                    <p className="text-slate-500 text-sm">{section.description}</p>
                                </div>
                                {sectionIdx === 0 && (
                                    <motion.button
                                        whileHover={{ scale: 1.05, x: 5 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => navigate('/all-calculators')}
                                        className="text-primary-600 font-semibold text-sm flex items-center gap-1 group"
                                    >
                                        {t('viewAll')}
                                        <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
                                    </motion.button>
                                )}
                            </div>

                            <motion.div
                                variants={container}
                                initial="hidden"
                                animate="show"
                                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                            >
                                {section.calculators.map((calc) => (
                                    <NeumorphicCard
                                        key={calc.id}
                                        onClick={() => calc.path !== '#' && navigate(calc.path)}
                                        hover={calc.path !== '#'}
                                        variants={item}
                                        className={`relative ${calc.comingSoon ? 'opacity-70' : ''}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-card ${calc.iconBg} ${calc.iconColor}`}>
                                                {calc.icon}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-base font-bold text-slate-800">
                                                        {calc.title}
                                                    </h3>
                                                    {calc.comingSoon && (
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                                            Coming Soon
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-slate-500 text-sm">
                                                    {calc.description}
                                                </p>
                                            </div>
                                        </div>
                                    </NeumorphicCard>
                                ))}
                            </motion.div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </PageTransition>
    );
};

export default Dashboard;

