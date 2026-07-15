import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TrendingUp, AlertTriangle, CheckCircle2, Target, Wallet, Calendar, Percent, PiggyBank } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const RetirementPlanner: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();
    const { t } = useTranslation();

    // Input states
    const [currentAge, setCurrentAge] = useState(30);
    const [retirementAge, setRetirementAge] = useState(60);
    const [monthlyIncome, setMonthlyIncome] = useState(50000);
    const [savingsRate, setSavingsRate] = useState(20);
    const [currentSavings, setCurrentSavings] = useState(100000);
    const [expectedReturn, setExpectedReturn] = useState(7);
    const [monthlyExpenseInRetirement, setMonthlyExpenseInRetirement] = useState(30000);
    const [inflationRate, setInflationRate] = useState(3);
    const [lifeExpectancy, setLifeExpectancy] = useState(85);

    const calculations = useMemo(() => {
        const yearsToRetirement = retirementAge - currentAge;
        const yearsInRetirement = lifeExpectancy - retirementAge;
        const monthlySavings = (monthlyIncome * savingsRate) / 100;
        const monthlyRate = expectedReturn / 100 / 12;
        const annualInflation = inflationRate / 100;

        // Calculate future value of current savings + monthly contributions
        const data = [];
        let balance = currentSavings;

        for (let year = 0; year <= yearsToRetirement + yearsInRetirement; year++) {
            const age = currentAge + year;
            const isRetired = age >= retirementAge;

            data.push({
                year: age,
                label: `อายุ ${age}`,
                balance: Math.round(balance),
                phase: isRetired ? 'retirement' : 'saving',
            });

            if (!isRetired) {
                // Accumulation phase
                for (let month = 0; month < 12; month++) {
                    balance = (balance + monthlySavings) * (1 + monthlyRate);
                }
            } else {
                // Withdrawal phase - adjust for inflation
                const inflationMultiplier = Math.pow(1 + annualInflation, year - yearsToRetirement);
                const adjustedMonthlyExpense = monthlyExpenseInRetirement * inflationMultiplier;
                const annualWithdrawal = adjustedMonthlyExpense * 12;

                // Still earning returns on remaining balance
                balance = balance * (1 + expectedReturn / 100) - annualWithdrawal;
                if (balance < 0) balance = 0;
            }
        }

        // Calculate required retirement fund using 4% rule adjusted
        const inflationAdjustedExpense = monthlyExpenseInRetirement * Math.pow(1 + annualInflation, yearsToRetirement);
        const annualExpenseAtRetirement = inflationAdjustedExpense * 12;
        const requiredFund = annualExpenseAtRetirement * 25; // 4% withdrawal rate

        // Get projected savings at retirement
        const retirementData = data.find(d => d.year === retirementAge);
        const projectedSavings = retirementData?.balance || 0;

        // Gap analysis
        const gap = projectedSavings - requiredFund;
        const isOnTrack = gap >= 0;
        const fundingRatio = (projectedSavings / requiredFund) * 100;

        // Find when money runs out
        const runOutAge = data.find(d => d.balance === 0 && d.year > retirementAge)?.year || lifeExpectancy;

        return {
            data,
            projectedSavings,
            requiredFund,
            gap,
            isOnTrack,
            fundingRatio,
            yearsToRetirement,
            yearsInRetirement,
            monthlySavings,
            runOutAge,
            inflationAdjustedExpense,
        };
    }, [currentAge, retirementAge, monthlyIncome, savingsRate, currentSavings, expectedReturn, monthlyExpenseInRetirement, inflationRate, lifeExpectancy]);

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

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'retirement_planner',
            inputs: {
                currentAge,
                retirementAge,
                monthlyIncome,
                savingsRate,
                currentSavings,
                expectedReturn,
                monthlyExpenseInRetirement,
                inflationRate,
                lifeExpectancy,
            },
            outputs: {
                projectedSavings: calculations.projectedSavings,
                requiredFund: calculations.requiredFund,
                gap: calculations.gap,
                isOnTrack: calculations.isOnTrack ? 'yes' : 'no',
                fundingRatio: calculations.fundingRatio,
            },
        });

        if (id) {
            alert('Scenario saved successfully!');
        }
    };

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 px-6 pt-12 pb-24 rounded-b-[32px] overflow-hidden relative">
                {/* Animated background */}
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
                                {t('retirementPlanner')}
                            </h1>
                            <p className="text-white/70 text-sm mt-1">วางแผนเกษียณอย่างมั่นใจ</p>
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
                            <h2 className="text-xl font-bold mb-6 text-rose-600 dark:text-rose-400 flex items-center gap-2">
                                <PiggyBank className="w-5 h-5" />
                                ข้อมูลของคุณ
                            </h2>

                            <div className="space-y-5">
                                {/* Age Section */}
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Calendar className="w-4 h-4" />
                                        ช่วงอายุ
                                    </div>
                                    <NumericInputSlider
                                        label="อายุปัจจุบัน"
                                        value={currentAge}
                                        onChange={setCurrentAge}
                                        min={20}
                                        max={65}
                                        step={1}
                                        formatValue={(v: number) => `${v} ปี`}
                                    />
                                    <NumericInputSlider
                                        label="อายุเกษียณ"
                                        value={retirementAge}
                                        onChange={setRetirementAge}
                                        min={Math.max(currentAge + 1, 50)}
                                        max={75}
                                        step={1}
                                        formatValue={(v: number) => `${v} ปี`}
                                    />
                                    <NumericInputSlider
                                        label="อายุขัยคาดการณ์"
                                        value={lifeExpectancy}
                                        onChange={setLifeExpectancy}
                                        min={retirementAge + 5}
                                        max={100}
                                        step={1}
                                        formatValue={(v: number) => `${v} ปี`}
                                    />
                                </div>

                                {/* Income Section */}
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Wallet className="w-4 h-4" />
                                        รายได้และเงินออม
                                    </div>
                                    <NumericInputSlider
                                        label="รายได้ต่อเดือน"
                                        value={monthlyIncome}
                                        onChange={setMonthlyIncome}
                                        min={10000}
                                        max={500000}
                                        step={5000}
                                        formatValue={formatCurrency}
                                    />
                                    <NumericInputSlider
                                        label="อัตราการออม"
                                        value={savingsRate}
                                        onChange={setSavingsRate}
                                        min={5}
                                        max={60}
                                        step={1}
                                        unit="%"
                                    />
                                    <NumericInputSlider
                                        label="เงินออมปัจจุบัน"
                                        value={currentSavings}
                                        onChange={setCurrentSavings}
                                        min={0}
                                        max={10000000}
                                        step={50000}
                                        formatValue={formatCurrency}
                                    />
                                </div>

                                {/* Returns & Expenses */}
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Percent className="w-4 h-4" />
                                        ผลตอบแทนและค่าใช้จ่าย
                                    </div>
                                    <NumericInputSlider
                                        label="ผลตอบแทนที่คาดหวัง/ปี"
                                        value={expectedReturn}
                                        onChange={setExpectedReturn}
                                        min={1}
                                        max={15}
                                        step={0.5}
                                        unit="%"
                                    />
                                    <NumericInputSlider
                                        label="อัตราเงินเฟ้อ/ปี"
                                        value={inflationRate}
                                        onChange={setInflationRate}
                                        min={1}
                                        max={8}
                                        step={0.5}
                                        unit="%"
                                    />
                                    <NumericInputSlider
                                        label="ค่าใช้จ่ายต่อเดือน (หลังเกษียณ)"
                                        value={monthlyExpenseInRetirement}
                                        onChange={setMonthlyExpenseInRetirement}
                                        min={10000}
                                        max={200000}
                                        step={5000}
                                        formatValue={formatCurrency}
                                    />
                                </div>
                            </div>
                        </NeumorphicCard>

                        {/* Results Panel */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Status Card */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className={`p-6 rounded-3xl shadow-lg ${calculations.isOnTrack
                                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                                    : 'bg-gradient-to-br from-amber-500 to-orange-600'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        {calculations.isOnTrack
                                            ? <CheckCircle2 className="w-8 h-8 text-white" />
                                            : <AlertTriangle className="w-8 h-8 text-white" />
                                        }
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-xl">
                                            {calculations.isOnTrack ? '🎉 คุณพร้อมเกษียณ!' : '⚠️ ต้องวางแผนเพิ่ม'}
                                        </h3>
                                        <p className="text-white/80 text-sm mt-1">
                                            {calculations.isOnTrack
                                                ? `เงินของคุณเพียงพอถึงอายุ ${calculations.runOutAge} ปี`
                                                : `เงินจะหมดเมื่ออายุ ${calculations.runOutAge} ปี`
                                            }
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">ความพร้อม</p>
                                        <p className="text-white font-bold text-2xl">{calculations.fundingRatio.toFixed(0)}%</p>
                                    </div>
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">ระยะเวลาออม</p>
                                        <p className="text-white font-bold text-2xl">{calculations.yearsToRetirement} ปี</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">เงินออม/เดือน</p>
                                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{formatCurrency(calculations.monthlySavings)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">เงินที่จะมีตอนเกษียณ</p>
                                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(calculations.projectedSavings)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs mb-1">เงินที่ต้องมี</p>
                                    <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{formatCurrency(calculations.requiredFund)}</p>
                                </NeumorphicCard>
                            </div>

                            {/* Gap Analysis */}
                            <NeumorphicCard className="dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                                        {calculations.isOnTrack ? 'เกินเป้าหมาย' : 'ขาดอีก'}
                                    </span>
                                    <span className={`text-xl font-bold ${calculations.isOnTrack ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {calculations.isOnTrack ? '+' : '-'}{formatCurrency(Math.abs(calculations.gap))}
                                    </span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                                    <motion.div
                                        className={`h-full rounded-full ${calculations.isOnTrack ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(calculations.fundingRatio, 100)}%` }}
                                        transition={{ delay: 0.6, duration: 0.8 }}
                                    />
                                </div>
                            </NeumorphicCard>

                            {/* Chart */}
                            <NeumorphicCard className="h-[320px] dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                                <h2 className="text-lg font-bold mb-2 text-rose-600 dark:text-rose-400 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5" />
                                    กราฟเงินออมตลอดชีวิต
                                </h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <AreaChart data={calculations.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.1} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="year"
                                            stroke="#64748b"
                                            fontSize={11}
                                            tickFormatter={(v) => `${v}`}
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
                                            formatter={(value: any) => [formatCurrency(Number(value) || 0), 'เงินออม']}
                                            labelFormatter={(label) => `อายุ ${label} ปี`}
                                        />
                                        <ReferenceLine
                                            x={retirementAge}
                                            stroke="#f43f5e"
                                            strokeDasharray="5 5"
                                            label={{ value: 'เกษียณ', fill: '#f43f5e', fontSize: 11 }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="balance"
                                            name="เงินออม"
                                            stroke="#f43f5e"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorBalance)"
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
                                {loading ? 'กำลังบันทึก...' : 'บันทึกแผน'}
                            </NeumorphicButton>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default RetirementPlanner;
