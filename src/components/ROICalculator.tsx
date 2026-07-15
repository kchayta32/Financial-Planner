import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NumericInputSlider from '@/components/ui/NumericInputSlider';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';

const ROICalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();

    const [investmentAmount, setInvestmentAmount] = useState(5000);
    const [finalValue, setFinalValue] = useState(7500);
    const [years, setYears] = useState(3);

    const calculations = useMemo(() => {
        const totalReturn = finalValue - investmentAmount;
        const roi = (totalReturn / investmentAmount) * 100;
        const annualizedRoi = (Math.pow(finalValue / investmentAmount, 1 / years) - 1) * 100;

        return {
            totalReturn,
            roi,
            annualizedRoi,
        };
    }, [investmentAmount, finalValue, years]);

    const chartData = [
        { name: 'Initial', value: investmentAmount, color: '#3b82f6' },
        { name: 'Final', value: finalValue, color: '#10b981' },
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
            type: 'roi',
            inputs: { investmentAmount, finalValue, years },
            outputs: {
                roi: calculations.roi,
                annualizedRoi: calculations.annualizedRoi,
            },
        });

        if (id) {
            alert('ROI Scenario saved successfully!');
        }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className="bg-gradient-success px-6 pt-12 pb-20 rounded-b-[32px] overflow-hidden relative">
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
                        <span className="font-medium">Back</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -30, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                        className="text-3xl font-bold text-slate-800 drop-shadow-lg"
                    >
                        📈 ROI Calculator
                    </motion.h1>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Inputs */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-emerald-600">Inputs</h2>
                            <div className="space-y-6">
                                <NumericInputSlider
                                    label="Initial Investment"
                                    value={investmentAmount}
                                    onChange={setInvestmentAmount}
                                    min={100}
                                    max={100000}
                                    step={100}
                                    formatValue={formatCurrency}
                                    isCurrency={true}
                                />
                                <NumericInputSlider
                                    label="Final Value"
                                    value={finalValue}
                                    onChange={setFinalValue}
                                    min={100}
                                    max={200000}
                                    step={100}
                                    formatValue={formatCurrency}
                                    isCurrency={true}
                                />
                                <NumericInputSlider
                                    label="Investment Period (Years)"
                                    value={years}
                                    onChange={setYears}
                                    min={0.5}
                                    max={50}
                                    step={0.5}
                                    unit=" years"
                                />
                            </div>
                        </NeumorphicCard>

                        {/* Results */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-emerald-600">Results</h2>
                            <div className="space-y-4 mb-6">
                                <div className={`flex justify-between items-center p-4 rounded-card border ${calculations.totalReturn >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                    <span className="text-slate-600">Total Return</span>
                                    <span className={`text-2xl font-bold ${calculations.totalReturn >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {formatCurrency(calculations.totalReturn)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-primary-50 rounded-card border border-primary-100">
                                    <span className="text-slate-600">Total ROI</span>
                                    <span className="text-2xl font-bold text-primary-600">
                                        {calculations.roi.toFixed(2)}%
                                    </span>
                                </div>
                                <div className="flex justify-between items-center p-4 bg-violet-50 rounded-card border border-violet-100">
                                    <span className="text-slate-600">Annualized ROI</span>
                                    <span className="text-2xl font-bold text-violet-600">
                                        {calculations.annualizedRoi.toFixed(2)}%
                                    </span>
                                </div>
                            </div>

                            <div className="h-44 mb-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" stroke="#64748b" />
                                        <YAxis hide />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                                            contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                                            formatter={(value: any) => [formatCurrency(Number(value) || 0), '']}
                                        />
                                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <NeumorphicButton
                                onClick={handleSaveScenario}
                                className="w-full"
                                icon={<Save className="w-5 h-5" />}
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : 'Save Scenario'}
                            </NeumorphicButton>
                        </NeumorphicCard>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default ROICalculator;
