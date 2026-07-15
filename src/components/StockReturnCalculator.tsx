import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TrendingUp, TrendingDown, DollarSign, Percent, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const StockReturnCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { saveCalculation, loading } = useCalculationHistory();

    const [buyPrice, setBuyPrice] = useState(100);
    const [sellPrice, setSellPrice] = useState(150);
    const [sharesOwned, setSharesOwned] = useState(100);
    const [dividendReceived, setDividendReceived] = useState(500);
    const [holdingPeriod, setHoldingPeriod] = useState(2);

    const calculations = useMemo(() => {
        const capitalGain = (sellPrice - buyPrice) * sharesOwned;
        const totalInvestment = buyPrice * sharesOwned;
        const totalReturn = capitalGain + dividendReceived;
        const totalROI = (totalReturn / totalInvestment) * 100;
        const annualizedROI = (Math.pow((totalInvestment + totalReturn) / totalInvestment, 1 / holdingPeriod) - 1) * 100;
        const sellValue = sellPrice * sharesOwned;

        return {
            capitalGain,
            totalInvestment,
            totalReturn,
            totalROI,
            annualizedROI,
            sellValue,
        };
    }, [buyPrice, sellPrice, sharesOwned, dividendReceived, holdingPeriod]);

    // Generate chart data for investment growth
    const chartData = useMemo(() => {
        const data = [];
        for (let year = 0; year <= holdingPeriod; year++) {
            const progress = year / holdingPeriod;
            const value = calculations.totalInvestment + (calculations.totalReturn * progress);
            data.push({
                year: `Year ${year}`,
                value: Math.round(value),
            });
        }
        return data;
    }, [calculations, holdingPeriod]);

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
            type: 'stock-return',
            inputs: { buyPrice, sellPrice, sharesOwned, dividendReceived, holdingPeriod },
            outputs: {
                totalROI: calculations.totalROI,
                annualizedROI: calculations.annualizedROI,
                totalReturn: calculations.totalReturn,
            },
        });

        if (id) {
            alert('Stock return calculation saved!');
        }
    };

    const isProfit = calculations.totalReturn >= 0;

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className={`px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative ${isProfit
                ? 'bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600'
                : 'bg-gradient-to-br from-red-500 via-rose-600 to-pink-600'}`}>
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
                        {isProfit ? <TrendingUp className="w-8 h-8" /> : <TrendingDown className="w-8 h-8" />}
                        {t('stockReturn')}
                    </motion.h1>
                    <p className="text-white/70 mt-2">Calculate total return including capital gains and dividends</p>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Inputs */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                <DollarSign className="w-5 h-5" />
                                Stock Transaction
                            </h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label="Buy Price (per share)"
                                    value={buyPrice}
                                    onChange={setBuyPrice}
                                    min={1}
                                    max={5000}
                                    step={1}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
                                />
                                <NumericInputSlider
                                    label="Sell Price (per share)"
                                    value={sellPrice}
                                    onChange={setSellPrice}
                                    min={1}
                                    max={10000}
                                    step={1}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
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
                                <NumericInputSlider
                                    label="Total Dividends Received"
                                    value={dividendReceived}
                                    onChange={setDividendReceived}
                                    min={0}
                                    max={100000}
                                    step={100}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
                                />
                                <NumericInputSlider
                                    label="Holding Period (Years)"
                                    value={holdingPeriod}
                                    onChange={setHoldingPeriod}
                                    min={0.5}
                                    max={30}
                                    step={0.5}
                                    unit=" years"
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Results */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                <Percent className="w-5 h-5" />
                                {t('results')}
                            </h2>

                            {/* Total Return - Main Result */}
                            <div className={`rounded-2xl p-6 mb-6 text-white shadow-lg ${isProfit
                                ? 'bg-gradient-to-br from-emerald-500 to-green-600'
                                : 'bg-gradient-to-br from-red-500 to-rose-600'}`}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-white/70 text-sm">Total Return</p>
                                        <p className="text-4xl font-black mt-1">
                                            {isProfit ? '+' : ''}{formatCurrency(calculations.totalReturn)}
                                        </p>
                                        <p className="text-white/80 text-lg mt-1">
                                            {isProfit ? '+' : ''}{calculations.totalROI.toFixed(2)}% ROI
                                        </p>
                                    </div>
                                    {isProfit ? <TrendingUp className="w-12 h-12 opacity-30" /> : <TrendingDown className="w-12 h-12 opacity-30" />}
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                                    <span className="text-slate-600 dark:text-slate-300">Capital Gain</span>
                                    <span className={`text-xl font-bold ${calculations.capitalGain >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {calculations.capitalGain >= 0 ? '+' : ''}{formatCurrency(calculations.capitalGain)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl border border-purple-100 dark:border-purple-800">
                                    <span className="text-slate-600 dark:text-slate-300">Dividends</span>
                                    <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                                        +{formatCurrency(dividendReceived)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-amber-50 dark:bg-amber-900/30 rounded-xl border border-amber-100 dark:border-amber-800">
                                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                        <Calendar className="w-4 h-4" /> Annualized ROI
                                    </span>
                                    <span className={`text-xl font-bold ${calculations.annualizedROI >= 0 ? 'text-amber-600' : 'text-red-600'}`}>
                                        {calculations.annualizedROI >= 0 ? '+' : ''}{calculations.annualizedROI.toFixed(2)}%
                                    </span>
                                </div>
                            </div>

                            <div className="h-40 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={isProfit ? "#10b981" : "#ef4444"} stopOpacity={0.8} />
                                                <stop offset="95%" stopColor={isProfit ? "#10b981" : "#ef4444"} stopOpacity={0.1} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                                        <YAxis hide />
                                        <Tooltip
                                            formatter={(value) => formatCurrency(Number(value) || 0)}
                                            contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                                        />
                                        <Area type="monotone" dataKey="value" stroke={isProfit ? "#10b981" : "#ef4444"} fillOpacity={1} fill="url(#colorValue)" />
                                    </AreaChart>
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

export default StockReturnCalculator;
