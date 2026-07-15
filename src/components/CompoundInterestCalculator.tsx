import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';

const CompoundInterestCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();

    const [principal, setPrincipal] = useState(10000);
    const [monthlyContribution, setMonthlyContribution] = useState(500);
    const [interestRate, setInterestRate] = useState(7);
    const [years, setYears] = useState(10);

    const calculations = useMemo(() => {
        const data = [];
        let currentBalance = principal;
        let totalContributed = principal;
        const monthlyRate = interestRate / 100 / 12;

        for (let year = 0; year <= years; year++) {
            data.push({
                year: `Year ${year}`,
                balance: Math.round(currentBalance),
                contributed: Math.round(totalContributed),
                interest: Math.round(currentBalance - totalContributed),
            });

            if (year < years) {
                for (let month = 0; month < 12; month++) {
                    currentBalance = (currentBalance + monthlyContribution) * (1 + monthlyRate);
                    totalContributed += monthlyContribution;
                }
            }
        }

        const finalBalance = data[data.length - 1].balance;
        const totalInterest = finalBalance - totalContributed;

        return {
            data,
            finalBalance,
            totalContributed,
            totalInterest,
        };
    }, [principal, monthlyContribution, interestRate, years]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const handleSaveScenario = async () => {
        const id = await saveCalculation({
            type: 'compound_interest',
            inputs: { principal, monthlyContribution, interestRate, years },
            outputs: {
                finalBalance: calculations.finalBalance,
                totalContributed: calculations.totalContributed,
                totalInterest: calculations.totalInterest,
            },
        });

        if (id) {
            alert('Scenario saved successfully!');
        }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className="bg-gradient-secondary px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
                {/* Animated background */}
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="max-w-6xl mx-auto relative z-10">
                    <motion.button
                        whileHover={{ x: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-slate-700 hover:text-slate-900 transition-colors mb-6 drop-shadow-md"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -30, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                        className="text-3xl font-bold text-slate-800 drop-shadow-lg"
                    >
                        🐷 Compound Interest Calculator
                    </motion.h1>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Input Panel */}
                        <NeumorphicCard className="lg:col-span-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-violet-600">Inputs</h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label="Initial Principal"
                                    value={principal}
                                    onChange={setPrincipal}
                                    min={0}
                                    max={100000}
                                    step={1000}
                                    formatValue={formatCurrency}
                                    isCurrency={true}
                                />
                                <NumericInputSlider
                                    label="Monthly Contribution"
                                    value={monthlyContribution}
                                    onChange={setMonthlyContribution}
                                    min={0}
                                    max={5000}
                                    step={100}
                                    formatValue={formatCurrency}
                                    isCurrency={true}
                                />
                                <NumericInputSlider
                                    label="Interest Rate"
                                    value={interestRate}
                                    onChange={setInterestRate}
                                    min={0}
                                    max={20}
                                    step={0.1}
                                    unit="%"
                                />
                                <NumericInputSlider
                                    label="Time Period (Years)"
                                    value={years}
                                    onChange={setYears}
                                    min={1}
                                    max={50}
                                    step={1}
                                    formatValue={(v: number) => `${v} Years`}
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Results & Chart */}
                        <div className="lg:col-span-8 space-y-6">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <NeumorphicCard className="text-center py-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
                                    <p className="text-slate-500 text-sm mb-1">Total Value</p>
                                    <p className="text-2xl font-bold text-slate-800">{formatCurrency(calculations.finalBalance)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
                                    <p className="text-slate-500 text-sm mb-1">Total Contributed</p>
                                    <p className="text-2xl font-bold text-primary-600">{formatCurrency(calculations.totalContributed)}</p>
                                </NeumorphicCard>
                                <NeumorphicCard className="text-center py-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
                                    <p className="text-slate-500 text-sm mb-1">Total Interest</p>
                                    <p className="text-2xl font-bold text-emerald-600">{formatCurrency(calculations.totalInterest)}</p>
                                </NeumorphicCard>
                            </div>

                            {/* Chart */}
                            <NeumorphicCard className="h-[350px]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                                <h2 className="text-lg font-bold mb-4 text-violet-600">Growth Over Time</h2>
                                <ResponsiveContainer width="100%" height="85%">
                                    <AreaChart data={calculations.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorContributed" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="year" stroke="#64748b" fontSize={12} />
                                        <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => `$${value / 1000}k`} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                                            formatter={(value: any) => [formatCurrency(Number(value) || 0), '']}
                                        />
                                        <Legend />
                                        <Area type="monotone" dataKey="balance" name="Total Value" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorTotal)" />
                                        <Area type="monotone" dataKey="contributed" name="Contributed" stroke="#3b82f6" fillOpacity={1} fill="url(#colorContributed)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </NeumorphicCard>

                            <NeumorphicButton
                                onClick={handleSaveScenario}
                                className="w-full"
                                icon={<Save className="w-5 h-5" />}
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : 'Save Scenario'}
                            </NeumorphicButton>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default CompoundInterestCalculator;
