import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, History, Calculator, TrendingUp, PiggyBank, Clock, Heart, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory, type CalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';
import { db } from '@/lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';

const CalculationHistoryPage: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { loadCalculations, loading, error } = useCalculationHistory();
    const [calculations, setCalculations] = useState<CalculationHistory[]>([]);
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<string | null>(null);

    const calculatorTypes = [
        { id: 'loan', label: t('loanCalculator'), icon: <Calculator className="w-4 h-4" />, color: 'bg-blue-500' },
        { id: 'roi', label: 'ROI', icon: <TrendingUp className="w-4 h-4" />, color: 'bg-emerald-500' },
        { id: 'compound', label: t('compoundInterest'), icon: <PiggyBank className="w-4 h-4" />, color: 'bg-violet-500' },
        { id: 'tvm', label: 'TVM', icon: <Clock className="w-4 h-4" />, color: 'bg-cyan-500' },
        { id: 'retirement_planner', label: t('retirementPlanner'), icon: <Heart className="w-4 h-4" />, color: 'bg-rose-500' },
    ];

    const loadData = async () => {
        const data = await loadCalculations();
        setCalculations(data);
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredCalculations = selectedType
        ? calculations.filter(c => c.type === selectedType)
        : calculations;

    const getCalculatorInfo = (type: string) => {
        return calculatorTypes.find(c => c.id === type) || { label: type, icon: <Calculator className="w-4 h-4" />, color: 'bg-slate-500' };
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const getMainOutput = (calc: CalculationHistory): string => {
        const outputs = calc.outputs;
        switch (calc.type) {
            case 'loan':
                return formatCurrency(Number(outputs.monthlyPayment) || 0);
            case 'roi':
                return `${Number(outputs.annualizedROI || outputs.totalROI || 0).toFixed(2)}%`;
            case 'compound':
            case 'compound_interest':
                return formatCurrency(Number(outputs.finalBalance) || 0);
            case 'tvm':
                return formatCurrency(Number(outputs.result) || 0);
            case 'retirement_planner':
                return formatCurrency(Number(outputs.projectedSavings) || 0);
            default:
                return '-';
        }
    };

    const getMainOutputLabel = (type: string): string => {
        switch (type) {
            case 'loan':
                return 'ยอดผ่อน/เดือน';
            case 'roi':
                return 'ROI';
            case 'compound':
            case 'compound_interest':
                return 'ยอดสุดท้าย';
            case 'tvm':
                return 'ผลลัพธ์';
            case 'retirement_planner':
                return 'เงินตอนเกษียณ';
            default:
                return 'ผลลัพธ์';
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('ต้องการลบรายการนี้?')) return;

        setDeleting(id);
        try {
            await deleteDoc(doc(db, 'calculations', id));
            setCalculations(prev => prev.filter(c => c.id !== id));
        } catch (err) {
            console.error('Failed to delete:', err);
            alert('ลบรายการไม่สำเร็จ');
        }
        setDeleting(null);
    };

    const navigateToCalculator = (type: string) => {
        const routes: Record<string, string> = {
            loan: '/loan',
            roi: '/roi',
            compound: '/compound',
            compound_interest: '/compound',
            tvm: '/tvm',
            retirement_planner: '/retirement',
        };
        navigate(routes[type] || '/');
    };

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-6 pt-12 pb-24 rounded-b-[32px] overflow-hidden relative">
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute bottom-0 left-1/4 w-32 h-32 bg-white/5 rounded-full"
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />

                <div className="max-w-6xl mx-auto relative z-10">
                    <motion.button
                        whileHover={{ x: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">{t('back')}</span>
                    </motion.button>

                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-4"
                    >
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                            <History className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                                {t('history')}
                            </h1>
                            <p className="text-white/70 text-sm mt-1">ประวัติการคำนวณทั้งหมด</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Content */}
            <div className="px-4 md:px-6 -mt-12 pb-8">
                <div className="max-w-6xl mx-auto space-y-6">

                    {/* Filter Pills */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
                    >
                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedType(null)}
                            className={`flex-shrink-0 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${selectedType === null
                                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                                    : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md'
                                }`}
                        >
                            ทั้งหมด ({calculations.length})
                        </motion.button>
                        {calculatorTypes.map((type) => {
                            const count = calculations.filter(c => c.type === type.id).length;
                            if (count === 0) return null;
                            return (
                                <motion.button
                                    key={type.id}
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedType(type.id)}
                                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${selectedType === type.id
                                            ? `${type.color} text-white shadow-lg`
                                            : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md'
                                        }`}
                                >
                                    {type.icon}
                                    {type.label} ({count})
                                </motion.button>
                            );
                        })}

                        {/* Refresh Button */}
                        <motion.button
                            whileHover={{ rotate: 180 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={loadData}
                            disabled={loading}
                            className="flex-shrink-0 p-2 rounded-xl bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md ml-auto"
                        >
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </motion.button>
                    </motion.div>

                    {/* Error State */}
                    {error && (
                        <NeumorphicCard className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                            <p className="text-red-600 dark:text-red-400 text-center">{error}</p>
                        </NeumorphicCard>
                    )}

                    {/* Loading State */}
                    {loading && calculations.length === 0 && (
                        <div className="flex justify-center py-12">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full"
                            />
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && calculations.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-16"
                        >
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <History className="w-10 h-10 text-slate-400" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">ยังไม่มีประวัติ</h3>
                            <p className="text-slate-500 dark:text-slate-400 mb-6">บันทึกการคำนวณจากเครื่องคิดเลขต่างๆ เพื่อดูย้อนหลัง</p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/all-calculators')}
                                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold rounded-2xl shadow-lg"
                            >
                                ไปยังเครื่องคิดเลข
                            </motion.button>
                        </motion.div>
                    )}

                    {/* Calculation List */}
                    <AnimatePresence mode="popLayout">
                        {filteredCalculations.map((calc, index) => {
                            const info = getCalculatorInfo(calc.type);
                            return (
                                <motion.div
                                    key={calc.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -100 }}
                                    transition={{ delay: index * 0.05 }}
                                    layout
                                >
                                    <NeumorphicCard className="dark:bg-slate-800/50 p-4 hover:shadow-lg transition-shadow">
                                        <div className="flex items-start gap-4">
                                            {/* Icon */}
                                            <div className={`p-3 rounded-xl ${info.color} text-white shadow-lg flex-shrink-0`}>
                                                {info.icon}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate">
                                                            {info.label}
                                                        </h3>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                            {formatDate(calc.timestamp)}
                                                        </p>
                                                    </div>
                                                    <div className="text-right flex-shrink-0">
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">{getMainOutputLabel(calc.type)}</p>
                                                        <p className="font-bold text-lg text-primary-600 dark:text-primary-400">{getMainOutput(calc)}</p>
                                                    </div>
                                                </div>

                                                {/* Quick Info */}
                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {Object.entries(calc.inputs).slice(0, 3).map(([key, value]) => (
                                                        <span key={key} className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg">
                                                            {key}: {typeof value === 'number' ? value.toLocaleString() : value}
                                                        </span>
                                                    ))}
                                                </div>

                                                {/* Actions */}
                                                <div className="mt-3 flex gap-2">
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => navigateToCalculator(calc.type)}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg text-sm font-medium"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        เปิด
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => calc.id && handleDelete(calc.id)}
                                                        disabled={deleting === calc.id}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm font-medium"
                                                    >
                                                        <Trash2 className={`w-3.5 h-3.5 ${deleting === calc.id ? 'animate-spin' : ''}`} />
                                                        {deleting === calc.id ? '...' : 'ลบ'}
                                                    </motion.button>
                                                </div>
                                            </div>
                                        </div>
                                    </NeumorphicCard>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
        </PageTransition>
    );
};

export default CalculationHistoryPage;
