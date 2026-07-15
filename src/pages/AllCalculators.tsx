import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Search,
    TrendingUp,
    PiggyBank,
    Clock,
    Calculator,
    Home,
    CreditCard,
    Car,
    Receipt,
    BadgePercent,
    Briefcase,
    Banknote,
    ArrowDownToLine,
    Tag,
    Target,
    Heart,
    Sparkles,
    ChevronRight,
    LineChart,
    BarChart3,
    Coins,
    Landmark,
    Layers,
    TrendingDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/ui/PageTransition';
import { useTranslation } from '@/i18n';

const AllCalculators: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const categories = [
        { id: 'investment', name: t('catInvestment'), icon: <TrendingUp className="w-5 h-5" />, gradient: 'from-emerald-500 to-teal-600' },
        { id: 'loans', name: t('catLoans'), icon: <Calculator className="w-5 h-5" />, gradient: 'from-blue-500 to-indigo-600' },
        { id: 'stock', name: t('catStock'), icon: <LineChart className="w-5 h-5" />, gradient: 'from-violet-500 to-fuchsia-600' },
        { id: 'taxes', name: t('catTaxes'), icon: <Receipt className="w-5 h-5" />, gradient: 'from-amber-500 to-orange-600' },
        { id: 'utility', name: t('catUtility'), icon: <Tag className="w-5 h-5" />, gradient: 'from-purple-500 to-pink-600' },
    ];

    const allCalculators = [
        // Investment
        { id: 'roi', category: 'investment', title: t('roiCalculator'), description: t('roiCalculatorDesc'), icon: <TrendingUp />, path: '/roi', iconBg: 'bg-gradient-to-br from-emerald-400 to-teal-500', iconColor: 'text-white' },
        { id: 'compound', category: 'investment', title: t('compoundInterest'), description: t('compoundInterestDesc'), icon: <PiggyBank />, path: '/compound', iconBg: 'bg-gradient-to-br from-violet-400 to-purple-500', iconColor: 'text-white' },
        { id: 'tvm', category: 'investment', title: t('tvmCalculator'), description: t('tvmCalculatorDesc'), icon: <Clock />, path: '/tvm', iconBg: 'bg-gradient-to-br from-cyan-400 to-blue-500', iconColor: 'text-white' },
        { id: 'retirement', category: 'investment', title: t('retirementPlanner'), description: t('retirementPlanner'), icon: <Heart />, path: '/retirement', iconBg: 'bg-gradient-to-br from-rose-400 to-pink-500', iconColor: 'text-white' },
        { id: 'savings', category: 'investment', title: t('savingsGoal'), description: t('savingsGoal'), icon: <Target />, path: '/savings-goal', iconBg: 'bg-gradient-to-br from-blue-400 to-indigo-500', iconColor: 'text-white' },

        // Loans
        { id: 'loan', category: 'loans', title: t('loanCalculator'), description: t('loanCalculatorDesc'), icon: <Calculator />, path: '/loan', iconBg: 'bg-gradient-to-br from-blue-400 to-primary-500', iconColor: 'text-white' },
        { id: 'mortgage', category: 'loans', title: t('mortgageCalculator'), description: t('mortgageCalculator'), icon: <Home />, path: '/mortgage', iconBg: 'bg-gradient-to-br from-sky-400 to-blue-500', iconColor: 'text-white' },
        { id: 'credit-card', category: 'loans', title: t('creditCardPayoff'), description: t('creditCardPayoff'), icon: <CreditCard />, path: '/credit-card', iconBg: 'bg-gradient-to-br from-orange-400 to-red-500', iconColor: 'text-white' },
        { id: 'auto-loan', category: 'loans', title: t('autoLoan'), description: t('autoLoan'), icon: <Car />, path: '#', iconBg: 'bg-gradient-to-br from-slate-400 to-gray-500', iconColor: 'text-white', comingSoon: true },

        // Stock & Securities
        { id: 'dividend-yield', category: 'stock', title: t('dividendYield'), description: t('dividendYield'), icon: <Coins />, path: '/dividend-yield', iconBg: 'bg-gradient-to-br from-violet-400 to-purple-500', iconColor: 'text-white' },
        { id: 'pe-ratio', category: 'stock', title: t('peRatio'), description: t('peRatio'), icon: <BarChart3 />, path: '#', iconBg: 'bg-gradient-to-br from-fuchsia-400 to-pink-500', iconColor: 'text-white', comingSoon: true },
        { id: 'stock-return', category: 'stock', title: t('stockReturn'), description: t('stockReturn'), icon: <TrendingUp />, path: '/stock-return', iconBg: 'bg-gradient-to-br from-green-400 to-emerald-500', iconColor: 'text-white' },
        { id: 'bond-yield', category: 'stock', title: t('bondYield'), description: t('bondYield'), icon: <Landmark />, path: '#', iconBg: 'bg-gradient-to-br from-blue-400 to-indigo-500', iconColor: 'text-white', comingSoon: true },
        { id: 'mutual-fund-fees', category: 'stock', title: t('mutualFundFees'), description: t('mutualFundFees'), icon: <Layers />, path: '#', iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500', iconColor: 'text-white', comingSoon: true },
        { id: 'dca-simulator', category: 'stock', title: t('dcaSimulator'), description: t('dcaSimulator'), icon: <TrendingDown />, path: '/dca', iconBg: 'bg-gradient-to-br from-cyan-400 to-teal-500', iconColor: 'text-white' },

        // Taxes
        { id: 'vat', category: 'taxes', title: 'VAT/GST Calculator', description: 'VAT/GST Calculator', icon: <Receipt />, path: '#', iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500', iconColor: 'text-white', comingSoon: true },
        { id: 'income-tax', category: 'taxes', title: t('incomeTax'), description: t('incomeTax'), icon: <BadgePercent />, path: '#', iconBg: 'bg-gradient-to-br from-red-400 to-rose-500', iconColor: 'text-white', comingSoon: true },
        { id: 'margin', category: 'taxes', title: t('businessMargin'), description: t('businessMargin'), icon: <Briefcase />, path: '#', iconBg: 'bg-gradient-to-br from-indigo-400 to-violet-500', iconColor: 'text-white', comingSoon: true },

        // Utility
        { id: 'tip', category: 'utility', title: 'Tip Calculator', description: 'Tip Calculator', icon: <Banknote />, path: '#', iconBg: 'bg-gradient-to-br from-lime-400 to-green-500', iconColor: 'text-white', comingSoon: true },
        { id: 'inflation', category: 'utility', title: t('inflationCalculator'), description: t('inflationCalculator'), icon: <ArrowDownToLine />, path: '#', iconBg: 'bg-gradient-to-br from-zinc-400 to-slate-500', iconColor: 'text-white', comingSoon: true },
        { id: 'discount', category: 'utility', title: t('discountCalculator'), description: t('discountCalculator'), icon: <Tag />, path: '#', iconBg: 'bg-gradient-to-br from-teal-400 to-cyan-500', iconColor: 'text-white', comingSoon: true },
    ];

    const filteredCalculators = useMemo(() => {
        return allCalculators.filter(calc => {
            const matchesSearch = calc.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory ? calc.category === selectedCategory : true;
            return matchesSearch && matchesCategory;
        });
    }, [searchQuery, selectedCategory, t]);

    const handleNavigate = (path: string) => {
        if (path !== '#') {
            navigate(path);
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.06 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20, scale: 0.95 },
        show: { opacity: 1, y: 0, scale: 1 }
    };

    return (
        <PageTransition className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header Area with Premium Gradient */}
            <div className="bg-gradient-to-br from-primary-500 via-primary-600 to-indigo-700 px-6 pt-14 pb-28 rounded-b-[48px] relative overflow-hidden shadow-2xl">
                {/* Animated Background Elements */}
                <motion.div
                    className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl"
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2],
                        rotate: [0, 180, 360]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-2xl"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-full blur-3xl"
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, -90, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />

                <div className="max-w-6xl mx-auto relative z-10">
                    {/* Top Bar with Back Button and Icon */}
                    <div className="flex items-center justify-between mb-8">
                        <motion.button
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            whileHover={{ x: -4, scale: 1.02 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2.5 text-white/90 hover:text-white transition-all bg-white/15 hover:bg-white/25 px-5 py-2.5 rounded-2xl backdrop-blur-md shadow-lg border border-white/20"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span className="font-semibold text-sm">{t('back')}</span>
                        </motion.button>

                        {/* Floating App Icon */}
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                        >
                            <motion.div
                                className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-xl border border-white/30"
                                animate={{ y: [0, -6, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Sparkles className="w-7 h-7 text-white" />
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Title with Subtitle */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-3xl md:text-5xl font-black text-white mb-2 drop-shadow-lg tracking-tight">
                            {t('allCalculators')}
                        </h1>
                        <p className="text-white/70 text-sm md:text-base font-medium">
                            เครื่องคำนวณทางการเงินครบครัน
                        </p>
                    </motion.div>

                    {/* Premium Search Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative group max-w-xl mx-auto"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-blue-500/30 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                        <div className="relative">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors duration-300" />
                            <input
                                type="text"
                                placeholder={t('searchPlaceholder')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/95 backdrop-blur-xl border-2 border-white/50 rounded-2xl py-4 pl-14 pr-5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-white/30 focus:border-white transition-all shadow-2xl text-sm font-medium"
                            />
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-5 -mt-12 pb-24 relative z-20">
                {/* Category Pills - Horizontal Scroll */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide no-scrollbar -mx-1 px-1"
                >
                    <motion.button
                        whileHover={{ y: -3, scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedCategory(null)}
                        className={`flex-shrink-0 px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg ${selectedCategory === null
                            ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-primary-500/40'
                            : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white border border-slate-100/50 hover:shadow-xl'
                            }`}
                    >
                        ✨ {t('viewAll')}
                    </motion.button>
                    {categories.map((cat, idx) => (
                        <motion.button
                            key={cat.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35 + idx * 0.05 }}
                            whileHover={{ y: -3, scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex-shrink-0 flex items-center gap-2.5 px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg ${selectedCategory === cat.id
                                ? `bg-gradient-to-r ${cat.gradient} text-white shadow-lg`
                                : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white border border-slate-100/50 hover:shadow-xl'
                                }`}
                        >
                            {React.cloneElement(cat.icon as React.ReactElement<any>, { className: 'w-4 h-4' })}
                            {cat.name}
                        </motion.button>
                    ))}
                </motion.div>

                {/* Calculator Cards Grid */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredCalculators.map((calc) => (
                            <motion.div
                                key={calc.id}
                                variants={item}
                                layout
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                whileHover={{ y: -6, scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleNavigate(calc.path)}
                                className={`group cursor-pointer ${calc.comingSoon ? 'pointer-events-none' : ''}`}
                            >
                                <div className={`relative bg-white/80 backdrop-blur-xl rounded-3xl p-5 border border-slate-100/80 transition-all duration-300 ${calc.comingSoon
                                    ? 'opacity-60 grayscale-[0.3]'
                                    : 'hover:bg-white hover:shadow-2xl hover:border-primary-200/50'
                                    }`}>
                                    {/* Hover Glow Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-indigo-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                    <div className="relative flex items-center gap-4">
                                        {/* Icon with Gradient */}
                                        <motion.div
                                            className={`p-4 rounded-2xl ${calc.iconBg} ${calc.iconColor} shadow-lg group-hover:shadow-xl transition-shadow duration-300`}
                                            whileHover={{ rotate: [0, -10, 10, 0] }}
                                            transition={{ duration: 0.5 }}
                                        >
                                            {React.cloneElement(calc.icon as React.ReactElement<React.SVGProps<SVGSVGElement>>, {
                                                className: "w-6 h-6 drop-shadow-md"
                                            })}
                                        </motion.div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary-600 transition-colors leading-tight truncate">
                                                    {calc.title}
                                                </h3>
                                                {!calc.comingSoon && (
                                                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                                                )}
                                            </div>
                                            <p className="text-sm text-slate-500 line-clamp-1 leading-relaxed font-medium mt-0.5">
                                                {(calc as any).description || t('appName')}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Coming Soon Badge */}
                                    {calc.comingSoon && (
                                        <div className="absolute top-3 right-3">
                                            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-gradient-to-r from-slate-100 to-slate-200 text-slate-500 rounded-full shadow-sm">
                                                เร็วๆ นี้
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {/* Empty State */}
                {filteredCalculators.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-24"
                    >
                        <motion.div
                            className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <Search className="w-10 h-10 text-slate-400" />
                        </motion.div>
                        <h2 className="text-2xl font-bold text-slate-700 mb-3">{t('noResults').replace('{{query}}', searchQuery)}</h2>
                        <p className="text-slate-500 text-sm max-w-md mx-auto">ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่ใหม่</p>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}
                            className="mt-6 px-6 py-3 bg-gradient-to-r from-primary-500 to-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                        >
                            ดูทั้งหมด
                        </motion.button>
                    </motion.div>
                )}
            </div>
        </PageTransition>
    );
};

export default AllCalculators;
