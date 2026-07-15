import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Coins, TrendingUp, Percent, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const DividendYieldCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { saveCalculation, loading } = useCalculationHistory();

    const [stockPrice, setStockPrice] = useState(100);
    const [annualDividend, setAnnualDividend] = useState(4);
    const [sharesOwned, setSharesOwned] = useState(100);

    const calculations = useMemo(() => {
        const dividendYield = (annualDividend / stockPrice) * 100;
        const totalInvestment = stockPrice * sharesOwned;
        const annualDividendIncome = annualDividend * sharesOwned;
        const monthlyDividendIncome = annualDividendIncome / 12;
        const quarterlyDividendIncome = annualDividendIncome / 4;

        return {
            dividendYield,
            totalInvestment,
            annualDividendIncome,
            monthlyDividendIncome,
            quarterlyDividendIncome,
        };
    }, [stockPrice, annualDividend, sharesOwned]);

    const chartData = [
        { name: 'Investment', value: calculations.totalInvestment, color: '#3b82f6' },
        { name: 'Annual Dividend', value: calculations.annualDividendIncome, color: '#10b981' },
    ];

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'dividend-yield',
            inputs: { stockPrice, annualDividend, sharesOwned },
            outputs: {
                dividendYield: calculations.dividendYield,
                annualDividendIncome: calculations.annualDividendIncome,
            },
        });

        if (id) {
            alert('Dividend calculation saved!');
        }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className="bg-gradient-to-br from-violet-500 via-purple-600 to-fuchsia-600 px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="max-w-5xl mx-auto relative z-10">
                    <motion.button
                        whileHover={{ x: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/all-calculators')}
                        className="flex items-center gap-2 text-white/90 hover:text-white transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">{t('back')}</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -30, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                        className="text-3xl font-bold text-white drop-shadow-lg flex items-center gap-3"
                    >
                        <Coins className="w-8 h-8" />
                        {t('dividendYield')}
                    </motion.h1>
                    <p className="text-white/70 mt-2">Calculate dividend yield and income from stocks</p>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Inputs */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-violet-600 dark:text-violet-400 flex items-center gap-2">
                                <DollarSign className="w-5 h-5" />
                                Stock Information
                            </h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label="Stock Price"
                                    value={stockPrice}
                                    onChange={setStockPrice}
                                    min={1}
                                    max={10000}
                                    step={1}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
                                />
                                <NumericInputSlider
                                    label="Annual Dividend per Share"
                                    value={annualDividend}
                                    onChange={setAnnualDividend}
                                    min={0.1}
                                    max={500}
                                    step={0.1}
                                    formatValue={(v: number) => `฿${v.toFixed(2)}`}
                                />
                                <NumericInputSlider
                                    label="Shares Owned"
                                    value={sharesOwned}
                                    onChange={setSharesOwned}
                                    min={1}
                                    max={10000}
                                    step={1}
                                    formatValue={(v: number) => v.toLocaleString()}
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Results */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-violet-600 dark:text-violet-400 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                {t('results')}
                            </h2>

                            {/* Dividend Yield - Main Result */}
                            <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 mb-6 text-white shadow-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-white/70 text-sm">Dividend Yield</p>
                                        <p className="text-4xl font-black mt-1">{calculations.dividendYield.toFixed(2)}%</p>
                                    </div>
                                    <Percent className="w-12 h-12 opacity-30" />
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                                    <span className="text-slate-600 dark:text-slate-300">Total Investment</span>
                                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                        {formatCurrency(calculations.totalInvestment)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl border border-emerald-100 dark:border-emerald-800">
                                    <span className="text-slate-600 dark:text-slate-300">Annual Income</span>
                                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatCurrency(calculations.annualDividendIncome)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl border border-purple-100 dark:border-purple-800">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Quarterly</p>
                                        <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                                            {formatCurrency(calculations.quarterlyDividendIncome)}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-pink-50 dark:bg-pink-900/30 rounded-xl border border-pink-100 dark:border-pink-800">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Monthly</p>
                                        <p className="text-lg font-bold text-pink-600 dark:text-pink-400">
                                            {formatCurrency(calculations.monthlyDividendIncome)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="h-40 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={40}
                                            outerRadius={60}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <NeumorphicButton
                                onClick={handleSaveScenario}
                                className="w-full"
                                icon={<Save className="w-5 h-5" />}
                                disabled={loading}
                            >
                                {loading ? t('saving') : t('save')}
                            </NeumorphicButton>
                        </NeumorphicCard>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default DividendYieldCalculator;
