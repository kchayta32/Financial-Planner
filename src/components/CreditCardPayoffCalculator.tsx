import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TrendingDown, CreditCard, DollarSign, AlertTriangle, Zap, Target } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

interface PayoffStrategy {
    name: string;
    months: number;
    totalInterest: number;
    monthlyPayment: number;
    data: { month: number; balance: number; interest: number }[];
}

const CreditCardPayoffCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();
    const { t } = useTranslation();

    // Input states
    const [balance, setBalance] = useState(50000);
    const [interestRate, setInterestRate] = useState(18);
    const [minimumPaymentPercent, setMinimumPaymentPercent] = useState(3);
    const [extraPayment, setExtraPayment] = useState(0);
    const [payoffGoalMonths, setPayoffGoalMonths] = useState(24);

    const calculations = useMemo(() => {
        const monthlyRate = interestRate / 100 / 12;
        const minimumPayment = Math.max((balance * minimumPaymentPercent) / 100, 500); // Min 500 baht

        // Strategy 1: Minimum Payment Only
        const minimumOnly = calculatePayoff(balance, monthlyRate, minimumPayment, 0);

        // Strategy 2: Minimum + Extra
        const withExtra = calculatePayoff(balance, monthlyRate, minimumPayment, extraPayment);

        // Strategy 3: Goal-based (calculate required payment)
        const goalPayment = calculateRequiredPayment(balance, monthlyRate, payoffGoalMonths);
        const goalBased = calculatePayoff(balance, monthlyRate, goalPayment, 0);

        // Interest saved by paying extra
        const interestSaved = minimumOnly.totalInterest - withExtra.totalInterest;
        const monthsSaved = minimumOnly.months - withExtra.months;

        return {
            minimumPayment,
            minimumOnly,
            withExtra,
            goalBased,
            goalPayment,
            interestSaved,
            monthsSaved,
            effectivePayment: minimumPayment + extraPayment,
        };
    }, [balance, interestRate, minimumPaymentPercent, extraPayment, payoffGoalMonths]);

    function calculatePayoff(
        startBalance: number,
        monthlyRate: number,
        minimumPayment: number,
        extra: number
    ): PayoffStrategy {
        let currentBalance = startBalance;
        let month = 0;
        let totalInterest = 0;
        const data = [];
        const maxMonths = 600;

        const payment = minimumPayment + extra;

        while (currentBalance > 0 && month < maxMonths) {
            const interest = currentBalance * monthlyRate;
            totalInterest += interest;

            data.push({
                month,
                balance: Math.round(currentBalance),
                interest: Math.round(interest),
            });

            const principalPayment = Math.min(payment - interest, currentBalance);
            if (principalPayment <= 0) {
                // Can't pay off - infinite loop
                break;
            }
            currentBalance = Math.max(0, currentBalance - principalPayment);
            month++;
        }

        return {
            name: extra > 0 ? 'เพิ่มเงิน' : 'จ่ายขั้นต่ำ',
            months: month,
            totalInterest: Math.round(totalInterest),
            monthlyPayment: Math.round(payment),
            data,
        };
    }

    function calculateRequiredPayment(principal: number, monthlyRate: number, months: number): number {
        if (monthlyRate === 0) return principal / months;
        const factor = Math.pow(1 + monthlyRate, months);
        return (principal * monthlyRate * factor) / (factor - 1);
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatCompactCurrency = (value: number) => {
        if (value >= 1000000) return `฿${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `฿${(value / 1000).toFixed(0)}K`;
        return `฿${value}`;
    };

    const comparisonData = [
        {
            strategy: 'จ่ายขั้นต่ำ',
            months: calculations.minimumOnly.months,
            interest: calculations.minimumOnly.totalInterest,
            fill: '#f43f5e',
        },
        {
            strategy: `+${formatCurrency(extraPayment)}/เดือน`,
            months: calculations.withExtra.months,
            interest: calculations.withExtra.totalInterest,
            fill: '#10b981',
        },
        {
            strategy: `เป้าหมาย ${payoffGoalMonths} เดือน`,
            months: calculations.goalBased.months,
            interest: calculations.goalBased.totalInterest,
            fill: '#6366f1',
        },
    ];

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'loan',
            inputs: {
                balance,
                interestRate,
                minimumPaymentPercent,
                extraPayment,
            },
            outputs: {
                monthsToPayoff: calculations.withExtra.months,
                totalInterest: calculations.withExtra.totalInterest,
                monthlyPayment: calculations.effectivePayment,
                interestSaved: calculations.interestSaved,
            },
        });

        if (id) {
            alert(t('planSaved'));
        }
    };

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-orange-500 via-red-500 to-rose-600 px-6 pt-12 pb-24 rounded-b-[32px] overflow-hidden relative">
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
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
                            <CreditCard className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                                {t('creditCardPayoff')}
                            </h1>
                            <p className="text-white/70 text-sm mt-1">{t('creditCardDesc')}</p>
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
                            className="lg:col-span-5 dark:bg-slate-800/50"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <h2 className="text-xl font-bold mb-6 text-rose-600 dark:text-rose-400 flex items-center gap-2">
                                <CreditCard className="w-5 h-5" />
                                {t('cardInfo')}
                            </h2>

                            <div className="space-y-5">
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <DollarSign className="w-4 h-4" />
                                        ยอดหนี้และดอกเบี้ย
                                    </div>
                                    <NumericInputSlider
                                        label="ยอดหนี้คงค้าง"
                                        value={balance}
                                        onChange={setBalance}
                                        min={5000}
                                        max={500000}
                                        step={5000}
                                        formatValue={formatCurrency}
                                    />
                                    <NumericInputSlider
                                        label="อัตราดอกเบี้ย/ปี"
                                        value={interestRate}
                                        onChange={setInterestRate}
                                        min={10}
                                        max={28}
                                        step={0.5}
                                        unit="%"
                                    />
                                    <NumericInputSlider
                                        label="ยอดชำระขั้นต่ำ"
                                        value={minimumPaymentPercent}
                                        onChange={setMinimumPaymentPercent}
                                        min={1}
                                        max={10}
                                        step={0.5}
                                        unit="%"
                                    />
                                </div>

                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Zap className="w-4 h-4" />
                                        การชำระเพิ่ม
                                    </div>
                                    <NumericInputSlider
                                        label="จ่ายเพิ่มต่อเดือน"
                                        value={extraPayment}
                                        onChange={setExtraPayment}
                                        min={0}
                                        max={20000}
                                        step={500}
                                        formatValue={formatCurrency}
                                    />
                                    <NumericInputSlider
                                        label="เป้าหมายปิดหนี้"
                                        value={payoffGoalMonths}
                                        onChange={setPayoffGoalMonths}
                                        min={6}
                                        max={60}
                                        step={1}
                                        formatValue={(v: number) => `${v} เดือน`}
                                    />
                                </div>

                                {/* Warning for minimum payment */}
                                {calculations.minimumOnly.months > 120 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex gap-3"
                                    >
                                        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-amber-800 dark:text-amber-300 font-semibold text-sm">
                                                ⚠️ จ่ายขั้นต่ำนานเกินไป!
                                            </p>
                                            <p className="text-amber-700 dark:text-amber-400 text-xs mt-1">
                                                จะใช้เวลา {Math.floor(calculations.minimumOnly.months / 12)} ปี {calculations.minimumOnly.months % 12} เดือน และเสียดอกเบี้ย {formatCurrency(calculations.minimumOnly.totalInterest)}
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </NeumorphicCard>

                        {/* Results Panel */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Main Result */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="p-6 rounded-3xl shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600"
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        <Target className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-bold text-xl">
                                            💪 ปิดหนี้ใน {calculations.withExtra.months} เดือน
                                        </h3>
                                        <p className="text-white/80 text-sm">
                                            จ่ายเดือนละ {formatCurrency(calculations.effectivePayment)}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">ประหยัดดอกเบี้ย</p>
                                        <p className="text-white font-bold text-xl">{formatCurrency(calculations.interestSaved)}</p>
                                    </div>
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <p className="text-white/70 text-xs">เร็วขึ้น</p>
                                        <p className="text-white font-bold text-xl">{calculations.monthsSaved} เดือน</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Strategy Cards */}
                            <div className="grid grid-cols-3 gap-4">
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50 border-2 border-rose-200 dark:border-rose-800">
                                    <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold mb-1">จ่ายขั้นต่ำ</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{calculations.minimumOnly.months} เดือน</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">ดอกเบี้ย {formatCompactCurrency(calculations.minimumOnly.totalInterest)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50 border-2 border-emerald-200 dark:border-emerald-800">
                                    <p className="text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-1">+เพิ่มเงิน</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{calculations.withExtra.months} เดือน</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">ดอกเบี้ย {formatCompactCurrency(calculations.withExtra.totalInterest)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4 dark:bg-slate-800/50 border-2 border-indigo-200 dark:border-indigo-800">
                                    <p className="text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-1">เป้าหมาย</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{formatCurrency(calculations.goalPayment)}/เดือน</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">ปิดใน {payoffGoalMonths} เดือน</p>
                                </NeumorphicCard>
                            </div>

                            {/* Chart - Payoff Comparison */}
                            <NeumorphicCard className="h-[280px] dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                                <h2 className="text-lg font-bold mb-2 text-rose-600 dark:text-rose-400 flex items-center gap-2">
                                    <TrendingDown className="w-5 h-5" />
                                    เปรียบเทียบกลยุทธ์
                                </h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <BarChart data={comparisonData} layout="vertical" margin={{ left: 60 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis type="number" stroke="#64748b" fontSize={11} />
                                        <YAxis type="category" dataKey="strategy" stroke="#64748b" fontSize={11} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '12px' }}
                                            formatter={(value) => [
                                                typeof value === 'number' ? (value + ' เดือน') : String(value),
                                                'ระยะเวลา'
                                            ]}
                                        />
                                        <Legend />
                                        <Bar dataKey="months" name="เดือน" fill="#6366f1" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </NeumorphicCard>

                            {/* Payoff Progress Chart */}
                            <NeumorphicCard className="h-[250px] dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                                <h2 className="text-lg font-bold mb-2 text-indigo-600 dark:text-indigo-400">ยอดหนี้ลดลง</h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <AreaChart data={calculations.withExtra.data.slice(0, 60)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                                        <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompactCurrency} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '12px' }}
                                            formatter={(value) => [formatCurrency(Number(value) || 0), 'ยอดหนี้']}
                                            labelFormatter={(label) => `เดือนที่ ${label}`}
                                        />
                                        <Area type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorDebt)" />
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
                                {loading ? t('saving') : t('savePlan')}
                            </NeumorphicButton>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default CreditCardPayoffCalculator;
