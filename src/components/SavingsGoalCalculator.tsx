import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TrendingUp, Target, Wallet, Percent, PiggyBank, CheckCircle2, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const SavingsGoalCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();
    const { t } = useTranslation();

    // Input states
    const [goalAmount, setGoalAmount] = useState(500000);
    const [currentSavings, setCurrentSavings] = useState(50000);
    const [monthlyContribution, setMonthlyContribution] = useState(5000);
    const [interestRate, setInterestRate] = useState(5);
    const [goalType, setGoalType] = useState<'time' | 'amount'>('time'); // time = calculate time, amount = calculate monthly

    const calculations = useMemo(() => {
        const monthlyRate = interestRate / 100 / 12;

        if (goalType === 'time') {
            // Calculate time to reach goal with given monthly contribution
            let balance = currentSavings;
            let months = 0;
            const maxMonths = 600; // 50 years max
            const data = [];

            while (balance < goalAmount && months < maxMonths) {
                data.push({
                    month: months,
                    balance: Math.round(balance),
                    goal: goalAmount,
                });
                balance = (balance + monthlyContribution) * (1 + monthlyRate);
                months++;
            }

            // Add final point
            data.push({
                month: months,
                balance: Math.round(Math.min(balance, goalAmount)),
                goal: goalAmount,
            });

            const years = Math.floor(months / 12);
            const remainingMonths = months % 12;
            const totalContributed = monthlyContribution * months;
            const interestEarned = balance - currentSavings - totalContributed;

            return {
                data,
                months,
                years,
                remainingMonths,
                finalBalance: Math.min(balance, goalAmount),
                totalContributed,
                interestEarned,
                requiredMonthly: monthlyContribution,
                isAchievable: months < maxMonths,
            };
        } else {
            // Calculate required monthly contribution for a fixed time (default 5 years)
            const targetMonths = 60;

            // PMT formula: PMT = (FV - PV * (1+r)^n) * r / ((1+r)^n - 1)
            const futureValueFactor = Math.pow(1 + monthlyRate, targetMonths);
            const futureValueOfCurrent = currentSavings * futureValueFactor;
            const amountNeeded = goalAmount - futureValueOfCurrent;

            let requiredMonthly = 0;
            if (amountNeeded > 0 && monthlyRate > 0) {
                requiredMonthly = (amountNeeded * monthlyRate) / (futureValueFactor - 1);
            } else if (amountNeeded > 0) {
                requiredMonthly = amountNeeded / targetMonths;
            }

            // Generate chart data
            const data = [];
            let balance = currentSavings;
            for (let month = 0; month <= targetMonths; month++) {
                data.push({
                    month,
                    balance: Math.round(balance),
                    goal: goalAmount,
                });
                balance = (balance + requiredMonthly) * (1 + monthlyRate);
            }

            const totalContributed = requiredMonthly * targetMonths;
            const interestEarned = goalAmount - currentSavings - totalContributed;

            return {
                data,
                months: targetMonths,
                years: 5,
                remainingMonths: 0,
                finalBalance: goalAmount,
                totalContributed,
                interestEarned,
                requiredMonthly: Math.ceil(requiredMonthly),
                isAchievable: requiredMonthly > 0 && requiredMonthly < 1000000,
            };
        }
    }, [goalAmount, currentSavings, monthlyContribution, interestRate, goalType]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatCompactCurrency = (value: number) => {
        if (value >= 1000000) {
            return `฿${(value / 1000000).toFixed(1)}M`;
        } else if (value >= 1000) {
            return `฿${(value / 1000).toFixed(0)}K`;
        }
        return `฿${value}`;
    };

    const progressPercent = Math.min((currentSavings / goalAmount) * 100, 100);

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'compound', // Using compound as it's similar
            inputs: {
                goalAmount,
                currentSavings,
                monthlyContribution,
                interestRate,
                goalType,
            },
            outputs: {
                months: calculations.months,
                requiredMonthly: calculations.requiredMonthly,
                totalContributed: calculations.totalContributed,
                interestEarned: calculations.interestEarned,
            },
        });

        if (id) {
            alert(t('goalSaved'));
        }
    };

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 px-6 pt-12 pb-24 rounded-b-[32px] overflow-hidden relative">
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
                        onClick={() => navigate(-1)}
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
                            <Target className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                                {t('savingsGoal')}
                            </h1>
                            <p className="text-white/70 text-sm mt-1">{t('savingsGoalDesc')}</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Content */}
            <div className="px-4 md:px-6 -mt-12 pb-8">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                        {/* Input Panel */}
                        <NeumorphicCard
                            className="lg:col-span-5 dark:bg-slate-800/50 dark:border-slate-700/50"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <h2 className="text-xl font-bold mb-6 text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                                <PiggyBank className="w-5 h-5" />
                                {t('setGoal')}
                            </h2>

                            <div className="space-y-5">
                                {/* Goal Type Toggle */}
                                <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-700 rounded-xl">
                                    <button
                                        onClick={() => setGoalType('time')}
                                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${goalType === 'time'
                                            ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-md'
                                            : 'text-slate-500 dark:text-slate-400'
                                            }`}
                                    >
                                        <Clock className="w-4 h-4 inline mr-2" />
                                        {t('calculateTime')}
                                    </button>
                                    <button
                                        onClick={() => setGoalType('amount')}
                                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${goalType === 'amount'
                                            ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-md'
                                            : 'text-slate-500 dark:text-slate-400'
                                            }`}
                                    >
                                        <Wallet className="w-4 h-4 inline mr-2" />
                                        {t('calculateAmount')}
                                    </button>
                                </div>

                                {/* Goal Settings */}
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Target className="w-4 h-4" />
                                        {t('goalSettings')}
                                    </div>
                                    <NumericInputSlider
                                        label={t('goalAmount')}
                                        value={goalAmount}
                                        onChange={setGoalAmount}
                                        min={10000}
                                        max={10000000}
                                        step={10000}
                                        formatValue={formatCurrency}
                                    />
                                    <NumericInputSlider
                                        label={t('currentSavings')}
                                        value={currentSavings}
                                        onChange={setCurrentSavings}
                                        min={0}
                                        max={goalAmount}
                                        step={5000}
                                        formatValue={formatCurrency}
                                    />
                                </div>

                                {/* Contribution & Rate */}
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Percent className="w-4 h-4" />
                                        {t('savingsAndReturns')}
                                    </div>
                                    {goalType === 'time' && (
                                        <NumericInputSlider
                                            label={t('monthlySavings')}
                                            value={monthlyContribution}
                                            onChange={setMonthlyContribution}
                                            min={500}
                                            max={100000}
                                            step={500}
                                            formatValue={formatCurrency}
                                        />
                                    )}
                                    <NumericInputSlider
                                        label={t('expectedReturn')}
                                        value={interestRate}
                                        onChange={setInterestRate}
                                        min={0}
                                        max={15}
                                        step={0.5}
                                        unit="%"
                                    />
                                </div>

                                {/* Current Progress */}
                                <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{t('currentProgress')}</span>
                                        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{progressPercent.toFixed(1)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                                        <motion.div
                                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progressPercent}%` }}
                                            transition={{ duration: 0.8 }}
                                        />
                                    </div>
                                    <div className="flex justify-between mt-2 text-xs text-slate-500 dark:text-slate-400">
                                        <span>{formatCurrency(currentSavings)}</span>
                                        <span>{formatCurrency(goalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </NeumorphicCard>

                        {/* Results Panel */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Main Result Card */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="p-6 rounded-3xl shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        <CheckCircle2 className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-xl">
                                            {goalType === 'time'
                                                ? `🎯 ${t('reachGoalIn')} ${calculations.years} ${t('years')} ${calculations.remainingMonths} ${t('months')}`
                                                : `💰 ${t('needToSave')} ${formatCurrency(calculations.requiredMonthly)}`
                                            }
                                        </h3>
                                        <p className="text-white/80 text-sm mt-1">
                                            {t('stillNeed')} {formatCurrency(goalAmount - currentSavings)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">{t('totalSaved')}</p>
                                        <p className="text-white font-bold text-xl">{formatCurrency(calculations.totalContributed)}</p>
                                    </div>
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">{t('interestEarned')}</p>
                                        <p className="text-white font-bold text-xl">{formatCurrency(Math.max(0, calculations.interestEarned))}</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-3 gap-4">
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">{t('goal')}</p>
                                    <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(goalAmount)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">{t('monthlySavings')}</p>
                                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatCurrency(goalType === 'time' ? monthlyContribution : calculations.requiredMonthly)}
                                    </p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">{t('timePeriod')}</p>
                                    <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{calculations.months} {t('months')}</p>
                                </NeumorphicCard>
                            </div>

                            {/* Chart */}
                            <NeumorphicCard className="h-[280px] dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                                <h2 className="text-lg font-bold mb-2 text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5" />
                                    {t('savingsOverTime')}
                                </h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <AreaChart data={calculations.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="month"
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickFormatter={(v) => `${Math.floor(v / 12)}ปี`}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickFormatter={formatCompactCurrency}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255,255,255,0.95)',
                                                border: 'none',
                                                borderRadius: '12px',
                                                boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
                                            }}
                                            formatter={(value) => [formatCurrency(Number(value) || 0), 'เงินออม']}
                                            labelFormatter={(label) => `เดือนที่ ${label}`}
                                        />
                                        <ReferenceLine
                                            y={goalAmount}
                                            stroke="#10b981"
                                            strokeDasharray="5 5"
                                            label={{ value: 'เป้าหมาย', fill: '#10b981', fontSize: 11 }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="balance"
                                            stroke="#6366f1"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorSavings)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </NeumorphicCard>

                            {/* Save Button */}
                            <NeumorphicButton
                                onClick={handleSaveScenario}
                                className="w-full"
                                icon={<Save className="w-5 h-5" />}
                                disabled={loading}
                            >
                                {loading ? t('saving') : t('saveGoal')}
                            </NeumorphicButton>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default SavingsGoalCalculator;
