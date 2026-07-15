import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Calendar, TrendingUp, DollarSign, Repeat, Target } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const DCASimulator: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { saveCalculation, loading } = useCalculationHistory();

    const [monthlyInvestment, setMonthlyInvestment] = useState(5000);
    const [investmentPeriod, setInvestmentPeriod] = useState(5);
    const [expectedReturn, setExpectedReturn] = useState(8);
    const [initialInvestment, setInitialInvestment] = useState(10000);

    const calculations = useMemo(() => {
        const monthlyRate = expectedReturn / 100 / 12;
        const totalMonths = investmentPeriod * 12;

        // Calculate future value with DCA
        // FV = PMT × [(1 + r)^n - 1] / r × (1 + r) + PV × (1 + r)^n
        let futureValue = initialInvestment;
        const yearlyData = [];

        for (let month = 1; month <= totalMonths; month++) {
            futureValue = futureValue * (1 + monthlyRate) + monthlyInvestment;

            if (month % 12 === 0) {
                const year = month / 12;
                const totalInvested = initialInvestment + (monthlyInvestment * month);
                yearlyData.push({
                    year: `Year ${year}`,
                    invested: totalInvested,
                    value: Math.round(futureValue),
                    gain: Math.round(futureValue - totalInvested),
                });
            }
        }

        const totalInvested = initialInvestment + (monthlyInvestment * totalMonths);
        const totalGain = futureValue - totalInvested;
        const totalROI = (totalGain / totalInvested) * 100;
        const averageCost = totalInvested / totalMonths;

        return {
            futureValue,
            totalInvested,
            totalGain,
            totalROI,
            averageCost,
            yearlyData,
        };
    }, [monthlyInvestment, investmentPeriod, expectedReturn, initialInvestment]);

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
            type: 'dca-simulator',
            inputs: { monthlyInvestment, investmentPeriod, expectedReturn, initialInvestment },
            outputs: {
                futureValue: calculations.futureValue,
                totalGain: calculations.totalGain,
                totalROI: calculations.totalROI,
            },
        });

        if (id) {
            alert('DCA simulation saved!');
        }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className="bg-gradient-to-br from-cyan-500 via-teal-600 to-emerald-600 px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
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
                        <Repeat className="w-8 h-8" />
                        {t('dcaSimulator')}
                    </motion.h1>
                    <p className="text-white/70 mt-2">Simulate Dollar Cost Averaging investment strategy</p>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Inputs */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-teal-600 dark:text-teal-400 flex items-center gap-2">
                                <DollarSign className="w-5 h-5" />
                                DCA Settings
                            </h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label="Initial Investment"
                                    value={initialInvestment}
                                    onChange={setInitialInvestment}
                                    min={0}
                                    max={1000000}
                                    step={1000}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
                                />
                                <NumericInputSlider
                                    label="Monthly Investment"
                                    value={monthlyInvestment}
                                    onChange={setMonthlyInvestment}
                                    min={100}
                                    max={100000}
                                    step={100}
                                    formatValue={(v: number) => `฿${v.toLocaleString()}`}
                                />
                                <NumericInputSlider
                                    label="Investment Period"
                                    value={investmentPeriod}
                                    onChange={setInvestmentPeriod}
                                    min={1}
                                    max={40}
                                    step={1}
                                    unit=" years"
                                />
                                <NumericInputSlider
                                    label="Expected Annual Return"
                                    value={expectedReturn}
                                    onChange={setExpectedReturn}
                                    min={1}
                                    max={25}
                                    step={0.5}
                                    unit="%"
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Results */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-teal-600 dark:text-teal-400 flex items-center gap-2">
                                <Target className="w-5 h-5" />
                                {t('results')}
                            </h2>

                            {/* Future Value - Main Result */}
                            <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl p-6 mb-6 text-white shadow-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-white/70 text-sm">Future Value</p>
                                        <p className="text-3xl font-black mt-1">{formatCurrency(calculations.futureValue)}</p>
                                        <p className="text-white/80 text-sm mt-1">
                                            After {investmentPeriod} years
                                        </p>
                                    </div>
                                    <TrendingUp className="w-12 h-12 opacity-30" />
                                </div>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                        <DollarSign className="w-4 h-4" /> Total Invested
                                    </span>
                                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                        {formatCurrency(calculations.totalInvested)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl border border-emerald-100 dark:border-emerald-800">
                                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                        <TrendingUp className="w-4 h-4" /> Total Gain
                                    </span>
                                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                                        +{formatCurrency(calculations.totalGain)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl border border-purple-100 dark:border-purple-800">
                                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                        <Calendar className="w-4 h-4" /> Total ROI
                                    </span>
                                    <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                                        +{calculations.totalROI.toFixed(2)}%
                                    </span>
                                </div>
                            </div>

                            <div className="h-48 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={calculations.yearlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="year" stroke="#94a3b8" fontSize={10} />
                                        <YAxis hide />
                                        <Tooltip
                                            formatter={(value) => [formatCurrency(Number(value) || 0), value === calculations.yearlyData[0]?.invested ? 'Invested' : 'Value']}
                                            contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                                        />
                                        <Bar dataKey="invested" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                                    </BarChart>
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

export default DCASimulator;
