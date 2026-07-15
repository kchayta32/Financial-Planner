import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

const LoanCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();
    const { t } = useTranslation();

    const [loanAmount, setLoanAmount] = useState(200000);
    const [interestRate, setInterestRate] = useState(5);
    const [termYears, setTermYears] = useState(20);

    const calculations = useMemo(() => {
        const monthlyRate = interestRate / 100 / 12;
        const termMonths = termYears * 12;

        const monthlyPayment =
            (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
            (Math.pow(1 + monthlyRate, termMonths) - 1);

        const totalPayment = monthlyPayment * termMonths;
        const totalInterest = totalPayment - loanAmount;

        return {
            monthlyPayment: isNaN(monthlyPayment) ? 0 : monthlyPayment,
            totalPayment: isNaN(totalPayment) ? 0 : totalPayment,
            totalInterest: isNaN(totalInterest) ? 0 : totalInterest,
        };
    }, [loanAmount, interestRate, termYears]);

    const chartData = [
        { name: t('principal'), value: loanAmount, color: '#3b82f6' },
        { name: t('interest'), value: calculations.totalInterest, color: '#f59e0b' },
    ];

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
            type: 'loan',
            inputs: { loanAmount, interestRate, termYears },
            outputs: {
                monthlyPayment: calculations.monthlyPayment,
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
            <div className="bg-gradient-header px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
                {/* Animated background */}
                <motion.div
                    className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="max-w-5xl mx-auto relative z-10">
                    <motion.button
                        whileHover={{ x: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-slate-700 hover:text-slate-900 transition-colors mb-6 drop-shadow-md"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">{t('back')}</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -30, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                        className="text-3xl font-bold text-slate-800 drop-shadow-lg"
                    >
                        {t('loanCalculator')}
                    </motion.h1>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Input Panel */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-primary-600">{t('inputs')}</h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label={t('loanAmount')}
                                    value={loanAmount}
                                    onChange={setLoanAmount}
                                    min={10000}
                                    max={1000000}
                                    step={5000}
                                    formatValue={(val) => formatCurrency(val)}
                                    isCurrency={true}
                                />

                                <NumericInputSlider
                                    label={t('interestRate')}
                                    value={interestRate}
                                    onChange={setInterestRate}
                                    min={0.1}
                                    max={20}
                                    step={0.1}
                                    unit="%"
                                />

                                <NumericInputSlider
                                    label={t('loanTerm')}
                                    value={termYears}
                                    onChange={setTermYears}
                                    min={1}
                                    max={30}
                                    step={1}
                                    formatValue={(val) => `${val} years`}
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Output Panel */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-primary-600">{t('results')}</h2>
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center p-4 bg-primary-50 rounded-card border border-primary-100">
                                    <span className="text-slate-600">{t('monthlyPayment')}</span>
                                    <span className="text-2xl font-bold text-primary-600">
                                        {formatCurrency(calculations.monthlyPayment)}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center p-4 bg-amber-50 rounded-card border border-amber-100">
                                    <span className="text-slate-600">{t('totalInterest')}</span>
                                    <span className="text-2xl font-bold text-amber-600">
                                        {formatCurrency(calculations.totalInterest)}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-card border border-slate-200">
                                    <span className="text-slate-600">{t('totalPayment')}</span>
                                    <span className="text-2xl font-bold text-slate-800">
                                        {formatCurrency(calculations.totalPayment)}
                                    </span>
                                </div>
                            </div>

                            <NeumorphicButton
                                onClick={handleSaveScenario}
                                variant="primary"
                                disabled={loading}
                                icon={<Save className="w-5 h-5" />}
                                className="w-full"
                            >
                                {loading ? t('saving') : t('saveScenario')}
                            </NeumorphicButton>
                        </NeumorphicCard>
                    </div>

                    {/* Chart */}
                    <NeumorphicCard className="" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <h2 className="text-xl font-bold mb-6 text-primary-600">Principal vs Interest</h2>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                                        outerRadius={90}
                                        innerRadius={50}
                                        fill="#8884d8"
                                        dataKey="value"
                                        strokeWidth={0}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value: any) => [formatCurrency(Number(value) || 0), '']}
                                        contentStyle={{
                                            backgroundColor: 'white',
                                            border: 'none',
                                            borderRadius: '12px',
                                            boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
                                        }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </NeumorphicCard>
                </div>
            </div>
        </PageTransition>
    );
};

export default LoanCalculator;
