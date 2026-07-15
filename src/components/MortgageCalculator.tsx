import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TrendingDown, Home, Percent, DollarSign, BarChart3, Table } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const MortgageCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();
    const { t } = useTranslation();

    // Input states
    const [homePrice, setHomePrice] = useState(3000000);
    const [downPaymentPercent, setDownPaymentPercent] = useState(20);
    const [interestRate, setInterestRate] = useState(6.5);
    const [loanTerm, setLoanTerm] = useState(30);
    const [showAmortization, setShowAmortization] = useState(false);

    const calculations = useMemo(() => {
        const downPayment = (homePrice * downPaymentPercent) / 100;
        const loanAmount = homePrice - downPayment;
        const monthlyRate = interestRate / 100 / 12;
        const totalPayments = loanTerm * 12;

        // Monthly payment formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
        let monthlyPayment = 0;
        if (monthlyRate > 0) {
            const factor = Math.pow(1 + monthlyRate, totalPayments);
            monthlyPayment = loanAmount * (monthlyRate * factor) / (factor - 1);
        } else {
            monthlyPayment = loanAmount / totalPayments;
        }

        const totalPayment = monthlyPayment * totalPayments;
        const totalInterest = totalPayment - loanAmount;

        // Generate amortization schedule
        const amortization = [];
        let balance = loanAmount;
        let cumulativeInterest = 0;
        let cumulativePrincipal = 0;

        for (let month = 1; month <= totalPayments; month++) {
            const interestPayment = balance * monthlyRate;
            const principalPayment = monthlyPayment - interestPayment;
            balance -= principalPayment;
            cumulativeInterest += interestPayment;
            cumulativePrincipal += principalPayment;

            if (month % 12 === 0 || month <= 12 || month === totalPayments) {
                amortization.push({
                    month,
                    year: Math.ceil(month / 12),
                    payment: Math.round(monthlyPayment),
                    principal: Math.round(principalPayment),
                    interest: Math.round(interestPayment),
                    balance: Math.max(0, Math.round(balance)),
                    cumulativeInterest: Math.round(cumulativeInterest),
                    cumulativePrincipal: Math.round(cumulativePrincipal),
                });
            }
        }

        // Chart data (yearly)
        const chartData = [];
        balance = loanAmount;
        for (let year = 0; year <= loanTerm; year++) {
            chartData.push({
                year,
                balance: Math.round(balance),
                paid: Math.round(loanAmount - balance),
            });
            for (let month = 0; month < 12 && balance > 0; month++) {
                const interestPayment = balance * monthlyRate;
                const principalPayment = monthlyPayment - interestPayment;
                balance -= principalPayment;
            }
        }

        return {
            loanAmount,
            downPayment,
            monthlyPayment,
            totalPayment,
            totalInterest,
            amortization: amortization.slice(0, 50), // First 50 entries for display
            chartData,
            principalPercent: (loanAmount / totalPayment) * 100,
            interestPercent: (totalInterest / totalPayment) * 100,
        };
    }, [homePrice, downPaymentPercent, interestRate, loanTerm]);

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

    const pieData = [
        { name: 'เงินต้น', value: calculations.loanAmount, color: '#3b82f6' },
        { name: 'ดอกเบี้ย', value: calculations.totalInterest, color: '#f43f5e' },
    ];

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'loan',
            inputs: {
                homePrice,
                downPaymentPercent,
                interestRate,
                loanTerm,
            },
            outputs: {
                loanAmount: calculations.loanAmount,
                monthlyPayment: calculations.monthlyPayment,
                totalPayment: calculations.totalPayment,
                totalInterest: calculations.totalInterest,
            },
        });

        if (id) {
            alert(t('planSaved'));
        }
    };

    return (
        <PageTransition className="min-h-screen dark:bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-600 px-6 pt-12 pb-24 rounded-b-[32px] overflow-hidden relative">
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
                            <Home className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                                {t('mortgageCalculator')}
                            </h1>
                            <p className="text-white/70 text-sm mt-1">{t('mortgageDesc')}</p>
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
                            <h2 className="text-xl font-bold mb-6 text-sky-600 dark:text-sky-400 flex items-center gap-2">
                                <Home className="w-5 h-5" />
                                {t('loanInfo')}
                            </h2>

                            <div className="space-y-5">
                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <DollarSign className="w-4 h-4" />
                                        ราคาและเงินดาวน์
                                    </div>
                                    <NumericInputSlider
                                        label="ราคาบ้าน"
                                        value={homePrice}
                                        onChange={setHomePrice}
                                        min={500000}
                                        max={20000000}
                                        step={100000}
                                        formatValue={formatCurrency}
                                    />
                                    <NumericInputSlider
                                        label="เงินดาวน์"
                                        value={downPaymentPercent}
                                        onChange={setDownPaymentPercent}
                                        min={5}
                                        max={50}
                                        step={5}
                                        unit="%"
                                    />
                                    <div className="text-sm text-slate-500 dark:text-slate-400 text-center">
                                        เงินดาวน์: {formatCurrency(calculations.downPayment)} | กู้: {formatCurrency(calculations.loanAmount)}
                                    </div>
                                </div>

                                <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl space-y-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                        <Percent className="w-4 h-4" />
                                        ดอกเบี้ยและระยะเวลา
                                    </div>
                                    <NumericInputSlider
                                        label="อัตราดอกเบี้ย/ปี"
                                        value={interestRate}
                                        onChange={setInterestRate}
                                        min={1}
                                        max={15}
                                        step={0.25}
                                        unit="%"
                                    />
                                    <NumericInputSlider
                                        label="ระยะเวลาผ่อน"
                                        value={loanTerm}
                                        onChange={setLoanTerm}
                                        min={5}
                                        max={35}
                                        step={1}
                                        formatValue={(v: number) => `${v} ปี`}
                                    />
                                </div>

                                {/* Pie Chart */}
                                <div className="h-[200px] relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={80}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center">
                                            <p className="text-xs text-slate-500 dark:text-slate-400">ยอดชำระรวม</p>
                                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatCompactCurrency(calculations.totalPayment)}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-center gap-6 text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                        <span className="text-slate-600 dark:text-slate-300">เงินต้น</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                                        <span className="text-slate-600 dark:text-slate-300">ดอกเบี้ย</span>
                                    </div>
                                </div>
                            </div>
                        </NeumorphicCard>

                        {/* Results Panel */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Main Result */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 }}
                                className="p-6 rounded-3xl shadow-lg bg-gradient-to-br from-sky-500 to-blue-600"
                            >
                                <div className="text-center">
                                    <p className="text-white/70 text-sm mb-1">ยอดผ่อนต่อเดือน</p>
                                    <p className="text-white font-black text-4xl">{formatCurrency(calculations.monthlyPayment)}</p>
                                    <p className="text-white/60 text-xs mt-2">ผ่อน {loanTerm * 12} เดือน ({loanTerm} ปี)</p>
                                </div>

                                <div className="mt-6 grid grid-cols-3 gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl text-center">
                                        <p className="text-white/70 text-xs">เงินกู้</p>
                                        <p className="text-white font-bold">{formatCompactCurrency(calculations.loanAmount)}</p>
                                    </div>
                                    <div className="p-3 bg-white/10 rounded-xl text-center">
                                        <p className="text-white/70 text-xs">ดอกเบี้ยรวม</p>
                                        <p className="text-white font-bold">{formatCompactCurrency(calculations.totalInterest)}</p>
                                    </div>
                                    <div className="p-3 bg-white/10 rounded-xl text-center">
                                        <p className="text-white/70 text-xs">ชำระรวม</p>
                                        <p className="text-white font-bold">{formatCompactCurrency(calculations.totalPayment)}</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Chart */}
                            <NeumorphicCard className="h-[280px] dark:bg-slate-800/50" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                                <h2 className="text-lg font-bold mb-2 text-sky-600 dark:text-sky-400 flex items-center gap-2">
                                    <TrendingDown className="w-5 h-5" />
                                    ยอดหนี้คงเหลือ
                                </h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <AreaChart data={calculations.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickFormatter={(v) => `ปี ${v}`} />
                                        <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompactCurrency} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '12px' }}
                                            formatter={(value) => [formatCurrency(Number(value) || 0), 'ยอดคงเหลือ']}
                                            labelFormatter={(label) => `ปีที่ ${label}`}
                                        />
                                        <Area type="monotone" dataKey="balance" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </NeumorphicCard>

                            {/* Amortization Toggle */}
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowAmortization(!showAmortization)}
                                className="w-full p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <Table className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">ตารางผ่อนชำระ</span>
                                </div>
                                <motion.div animate={{ rotate: showAmortization ? 180 : 0 }}>
                                    <BarChart3 className="w-5 h-5 text-slate-400" />
                                </motion.div>
                            </motion.button>

                            {/* Amortization Table */}
                            <AnimatePresence>
                                {showAmortization && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <NeumorphicCard className="dark:bg-slate-800/50 overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-slate-500 dark:text-slate-400 border-b dark:border-slate-700">
                                                        <th className="py-2 px-2 text-left">เดือน</th>
                                                        <th className="py-2 px-2 text-right">ผ่อน</th>
                                                        <th className="py-2 px-2 text-right">เงินต้น</th>
                                                        <th className="py-2 px-2 text-right">ดอกเบี้ย</th>
                                                        <th className="py-2 px-2 text-right">คงเหลือ</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {calculations.amortization.slice(0, 24).map((row, idx) => (
                                                        <tr key={idx} className="border-b dark:border-slate-700/50 text-slate-700 dark:text-slate-300">
                                                            <td className="py-2 px-2">{row.month}</td>
                                                            <td className="py-2 px-2 text-right">{formatCurrency(row.payment)}</td>
                                                            <td className="py-2 px-2 text-right text-blue-600 dark:text-blue-400">{formatCurrency(row.principal)}</td>
                                                            <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400">{formatCurrency(row.interest)}</td>
                                                            <td className="py-2 px-2 text-right font-semibold">{formatCurrency(row.balance)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {calculations.amortization.length > 24 && (
                                                <p className="text-center text-xs text-slate-400 py-2">แสดง 24 เดือนแรก จากทั้งหมด {loanTerm * 12} เดือน</p>
                                            )}
                                        </NeumorphicCard>
                                    </motion.div>
                                )}
                            </AnimatePresence>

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

export default MortgageCalculator;
