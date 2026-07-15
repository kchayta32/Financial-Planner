import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, RotateCcw, HelpCircle, Mail, BookOpen, History, Table } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NeumorphicCard from '@/components/ui/NeumorphicCard';
import NeumorphicButton from '@/components/ui/NeumorphicButton';
import PageTransition from '@/components/ui/PageTransition';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';

// Compounding frequency options
const COMPOUNDING_OPTIONS = [
    { label: 'Annually', value: 1 },
    { label: 'Semiannually', value: 2 },
    { label: 'Quarterly', value: 4 },
    { label: 'Monthly', value: 12 },
    { label: 'Semimonthly', value: 24 },
    { label: 'Biweekly', value: 26 },
    { label: 'Weekly', value: 52 },
    { label: 'Daily', value: 365 },
];

// Currency options
const CURRENCY_OPTIONS = [
    { label: 'USD ($)', value: 'USD', symbol: '$', locale: 'en-US' },
    { label: 'THB (฿)', value: 'THB', symbol: '฿', locale: 'th-TH' },
];

// Payment timing options
type PaymentTiming = 'end' | 'beginning';

// TVM Calculation Functions with payment timing support
const calculateFV = (pv: number, pmt: number, rate: number, n: number, timing: PaymentTiming = 'end'): number => {
    if (rate === 0) return pv + pmt * n;
    const fvPV = pv * Math.pow(1 + rate, n);
    let fvPMT = pmt * ((Math.pow(1 + rate, n) - 1) / rate);
    if (timing === 'beginning') fvPMT *= (1 + rate);
    return fvPV + fvPMT;
};

const calculatePV = (fv: number, pmt: number, rate: number, n: number, timing: PaymentTiming = 'end'): number => {
    if (rate === 0) return fv - pmt * n;
    const pvFV = fv / Math.pow(1 + rate, n);
    let pvPMT = pmt * ((1 - Math.pow(1 + rate, -n)) / rate);
    if (timing === 'beginning') pvPMT *= (1 + rate);
    return pvFV - pvPMT;
};

const calculatePMT = (pv: number, fv: number, rate: number, n: number, timing: PaymentTiming = 'end'): number => {
    if (rate === 0) return (fv - pv) / n;
    const numerator = rate * (fv + pv * Math.pow(1 + rate, n));
    let denominator = Math.pow(1 + rate, n) - 1;
    if (timing === 'beginning') denominator *= (1 + rate);
    return -numerator / denominator;
};

interface AmortizationRow {
    period: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
}

const generateAmortization = (pv: number, pmt: number, rate: number, n: number): AmortizationRow[] => {
    const rows: AmortizationRow[] = [];
    let balance = pv;
    const payment = Math.abs(pmt);

    for (let i = 1; i <= n && balance > 0; i++) {
        const interest = balance * rate;
        const principal = payment - interest;
        balance = Math.max(0, balance - principal);

        rows.push({
            period: i,
            payment: payment,
            principal: principal,
            interest: interest,
            balance: balance,
        });
    }
    return rows;
};

const TVMCalculator: React.FC = () => {
    const navigate = useNavigate();
    const { saveCalculation, loading } = useCalculationHistory();

    // Input states
    const [pv, setPv] = useState<string>('10000');
    const [pmt, setPmt] = useState<string>('');
    const [fv, setFv] = useState<string>('0');
    const [annualRate, setAnnualRate] = useState<string>('5');
    const [periods, setPeriods] = useState<string>('12');
    const [compounding, setCompounding] = useState<number>(12);
    const [paymentTiming, setPaymentTiming] = useState<PaymentTiming>('end');
    const [currency, setCurrency] = useState<'USD' | 'THB'>('USD');

    // UI states
    const [solveFor, setSolveFor] = useState<'PV' | 'PMT' | 'FV'>('FV');
    const [showInstructions, setShowInstructions] = useState(false);
    const [showAmortization, setShowAmortization] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    // Calculations
    const result = useMemo(() => {
        const pvNum = parseFloat(pv) || 0;
        const pmtNum = parseFloat(pmt) || 0;
        const fvNum = parseFloat(fv) || 0;
        const rateNum = (parseFloat(annualRate) || 0) / 100 / compounding;
        const nNum = parseFloat(periods) || 0;

        let calculatedValue = 0;
        let label = '';

        switch (solveFor) {
            case 'FV':
                calculatedValue = calculateFV(pvNum, pmtNum, rateNum, nNum, paymentTiming);
                label = 'Future Value';
                break;
            case 'PV':
                calculatedValue = calculatePV(fvNum, pmtNum, rateNum, nNum, paymentTiming);
                label = 'Present Value';
                break;
            case 'PMT':
                calculatedValue = calculatePMT(pvNum, fvNum, rateNum, nNum, paymentTiming);
                label = 'Payment';
                break;
        }

        return { value: isNaN(calculatedValue) ? 0 : calculatedValue, label };
    }, [pv, pmt, fv, annualRate, periods, compounding, solveFor, paymentTiming]);

    const amortizationData = useMemo(() => {
        const pvNum = parseFloat(pv) || 0;
        const rateNum = (parseFloat(annualRate) || 0) / 100 / compounding;
        const nNum = parseFloat(periods) || 0;
        const pmtNum = parseFloat(pmt) || Math.abs(calculatePMT(pvNum, 0, rateNum, nNum));
        return generateAmortization(pvNum, pmtNum, rateNum, nNum);
    }, [pv, pmt, annualRate, periods, compounding]);

    const currencyConfig = CURRENCY_OPTIONS.find(c => c.value === currency) || CURRENCY_OPTIONS[0];

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat(currencyConfig.locale, {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(value);
    };

    const handleReset = () => {
        setPv('10000');
        setPmt('');
        setFv('0');
        setAnnualRate('5');
        setPeriods('12');
        setCompounding(12);
        setPaymentTiming('end');
        setSolveFor('FV');
    };

    const handleLoadExample = () => {
        setPv('200000');
        setPmt('');
        setFv('0');
        setAnnualRate('6');
        setPeriods('360');
        setCompounding(12);
        setSolveFor('PMT');
    };

    const handleEmail = () => {
        const subject = encodeURIComponent('TVM Calculation Results');
        const body = encodeURIComponent(
            `TVM Calculator Results\n\n` +
            `Present Value (PV): ${formatCurrency(parseFloat(pv) || 0)}\n` +
            `Payment (PMT): ${formatCurrency(parseFloat(pmt) || 0)}\n` +
            `Future Value (FV): ${formatCurrency(parseFloat(fv) || 0)}\n` +
            `Annual Rate: ${annualRate}%\n` +
            `Periods: ${periods}\n` +
            `Compounding: ${COMPOUNDING_OPTIONS.find(o => o.value === compounding)?.label}\n\n` +
            `Result: ${result.label} = ${formatCurrency(result.value)}`
        );
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };

    const handleSave = async () => {
        const id = await saveCalculation({
            type: 'tvm',
            inputs: {
                pv: parseFloat(pv) || 0,
                pmt: parseFloat(pmt) || 0,
                fv: parseFloat(fv) || 0,
                annualRate: parseFloat(annualRate) || 0,
                periods: parseFloat(periods) || 0,
                compounding,
                solveFor,
            },
            outputs: {
                result: result.value,
                resultLabel: result.label,
            },
        });
        if (id) {
            alert('Calculation saved successfully!');
        }
    };

    return (
        <PageTransition className="min-h-screen">
            {/* Header */}
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 px-6 pt-12 pb-20 rounded-b-[32px]">
                <div className="max-w-5xl mx-auto">
                    <motion.button
                        whileHover={{ x: -4 }}
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-slate-800 hover:text-slate-900 transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back</span>
                    </motion.button>
                    <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl font-bold text-slate-800"
                    >
                        TVM Calculator
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-700 mt-2"
                    >
                        Time Value of Money
                    </motion.p>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 -mt-10 pb-8">
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Action Buttons Row */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap gap-2"
                    >
                        <NeumorphicButton variant="secondary" size="sm" icon={<RotateCcw className="w-4 h-4" />} onClick={handleReset}>
                            Reset
                        </NeumorphicButton>
                        <NeumorphicButton variant="secondary" size="sm" icon={<HelpCircle className="w-4 h-4" />} onClick={() => setShowInstructions(true)}>
                            Instructions
                        </NeumorphicButton>
                        <NeumorphicButton variant="secondary" size="sm" icon={<Mail className="w-4 h-4" />} onClick={handleEmail}>
                            Email
                        </NeumorphicButton>
                        <NeumorphicButton variant="secondary" size="sm" icon={<BookOpen className="w-4 h-4" />} onClick={handleLoadExample}>
                            Example
                        </NeumorphicButton>
                        <NeumorphicButton variant="secondary" size="sm" icon={<History className="w-4 h-4" />} onClick={() => setShowHistory(!showHistory)}>
                            History
                        </NeumorphicButton>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Input Panel */}
                        <NeumorphicCard initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                            <h2 className="text-xl font-bold mb-6 text-cyan-600">Inputs</h2>
                            <div className="space-y-5">
                                {/* Solve For */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">Solve For</label>
                                    <div className="flex gap-2">
                                        {['PV', 'PMT', 'FV'].map((option) => (
                                            <button
                                                key={option}
                                                onClick={() => setSolveFor(option as 'PV' | 'PMT' | 'FV')}
                                                className={`flex-1 py-2 rounded-button font-medium transition-all ${solveFor === option
                                                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-button'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                    }`}
                                            >
                                                {option}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment Timing */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Payment Timing
                                        <span className="ml-2 text-xs text-slate-400">When payments occur</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setPaymentTiming('end')}
                                            className={`flex-1 py-2 px-3 rounded-button font-medium transition-all text-sm ${paymentTiming === 'end'
                                                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-button'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                        >
                                            End of Period
                                        </button>
                                        <button
                                            onClick={() => setPaymentTiming('beginning')}
                                            className={`flex-1 py-2 px-3 rounded-button font-medium transition-all text-sm ${paymentTiming === 'beginning'
                                                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-button'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                        >
                                            Beginning
                                        </button>
                                    </div>
                                </div>

                                {/* Currency Selector */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Currency
                                        <span className="ml-2 text-xs text-slate-400">Display format</span>
                                    </label>
                                    <div className="flex gap-2">
                                        {CURRENCY_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                onClick={() => setCurrency(option.value as 'USD' | 'THB')}
                                                className={`flex-1 py-2 px-3 rounded-button font-medium transition-all ${currency === option.value
                                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-button'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Present Value */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Present Value (PV)
                                        <span className="ml-2 text-xs text-slate-400">Current money value</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={pv}
                                        onChange={(e) => setPv(e.target.value)}
                                        disabled={solveFor === 'PV'}
                                        className={`w-full px-4 py-3 rounded-card border transition-all ${solveFor === 'PV'
                                            ? 'bg-cyan-50 border-cyan-200 text-cyan-600'
                                            : 'bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100'
                                            } outline-none text-lg`}
                                        placeholder="0.00"
                                    />
                                </div>

                                {/* Payment */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Payment (PMT)
                                        <span className="ml-2 text-xs text-slate-400">Periodic payment</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={pmt}
                                        onChange={(e) => setPmt(e.target.value)}
                                        disabled={solveFor === 'PMT'}
                                        className={`w-full px-4 py-3 rounded-card border transition-all ${solveFor === 'PMT'
                                            ? 'bg-cyan-50 border-cyan-200 text-cyan-600'
                                            : 'bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100'
                                            } outline-none text-lg`}
                                        placeholder="0.00"
                                    />
                                </div>

                                {/* Future Value */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Future Value (FV)
                                        <span className="ml-2 text-xs text-slate-400">Target amount</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={fv}
                                        onChange={(e) => setFv(e.target.value)}
                                        disabled={solveFor === 'FV'}
                                        className={`w-full px-4 py-3 rounded-card border transition-all ${solveFor === 'FV'
                                            ? 'bg-cyan-50 border-cyan-200 text-cyan-600'
                                            : 'bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100'
                                            } outline-none text-lg`}
                                        placeholder="0.00"
                                    />
                                </div>

                                {/* Annual Rate */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Annual Rate (%)
                                        <span className="ml-2 text-xs text-slate-400">Interest rate per year</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={annualRate}
                                        onChange={(e) => setAnnualRate(e.target.value)}
                                        className="w-full px-4 py-3 rounded-card border bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none text-lg"
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>

                                {/* Periods */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Periods
                                        <span className="ml-2 text-xs text-slate-400">Total number of periods</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={periods}
                                        onChange={(e) => setPeriods(e.target.value)}
                                        className="w-full px-4 py-3 rounded-card border bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none text-lg"
                                        placeholder="0"
                                    />
                                </div>

                                {/* Compounding */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                        Compounding
                                        <span className="ml-2 text-xs text-slate-400">Frequency per year</span>
                                    </label>
                                    <select
                                        value={compounding}
                                        onChange={(e) => setCompounding(Number(e.target.value))}
                                        className="w-full px-4 py-3 rounded-card border bg-slate-50 border-slate-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 outline-none text-lg cursor-pointer"
                                    >
                                        {COMPOUNDING_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </NeumorphicCard>

                        {/* Result Panel */}
                        <NeumorphicCard initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                            <h2 className="text-xl font-bold mb-6 text-cyan-600">Result</h2>

                            {/* Main Result */}
                            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-card p-6 text-white mb-6">
                                <p className="text-blue-100 text-sm mb-1">{result.label}</p>
                                <p className="text-4xl font-bold">{formatCurrency(result.value)}</p>
                            </div>

                            {/* Summary */}
                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-card">
                                    <span className="text-slate-600">Present Value</span>
                                    <span className="font-semibold text-slate-800">{formatCurrency(parseFloat(pv) || 0)}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-card">
                                    <span className="text-slate-600">Payment</span>
                                    <span className="font-semibold text-slate-800">{formatCurrency(parseFloat(pmt) || 0)}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-card">
                                    <span className="text-slate-600">Future Value</span>
                                    <span className="font-semibold text-slate-800">{formatCurrency(parseFloat(fv) || 0)}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-card">
                                    <span className="text-slate-600">Annual Rate</span>
                                    <span className="font-semibold text-slate-800">{annualRate}%</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-card">
                                    <span className="text-slate-600">Periods</span>
                                    <span className="font-semibold text-slate-800">{periods}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <NeumorphicButton
                                    onClick={handleSave}
                                    variant="primary"
                                    disabled={loading}
                                    icon={<Save className="w-5 h-5" />}
                                    className="flex-1"
                                >
                                    {loading ? 'Saving...' : 'Save'}
                                </NeumorphicButton>
                                <NeumorphicButton
                                    onClick={() => setShowAmortization(true)}
                                    variant="outline"
                                    icon={<Table className="w-5 h-5" />}
                                    className="flex-1"
                                >
                                    Amortization
                                </NeumorphicButton>
                            </div>
                        </NeumorphicCard>
                    </div>
                </div>
            </div>

            {/* Instructions Modal */}
            <AnimatePresence>
                {showInstructions && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                            onClick={() => setShowInstructions(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] bg-white rounded-2xl shadow-2xl z-50 overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-6">
                                <h3 className="text-xl font-bold text-white">Instructions</h3>
                            </div>
                            <div className="p-6 max-h-[60vh] overflow-y-auto">
                                <div className="space-y-4 text-slate-600">
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Present Value (PV)</h4>
                                        <p className="text-sm">The current value of money. For loans, this is the loan amount.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Payment (PMT)</h4>
                                        <p className="text-sm">The periodic payment amount. Negative for payments out, positive for payments received.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Future Value (FV)</h4>
                                        <p className="text-sm">The target amount in the future. For loans paid off, this is 0.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Annual Rate (%)</h4>
                                        <p className="text-sm">The annual interest rate as a percentage.</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Periods</h4>
                                        <p className="text-sm">Total number of payment periods (e.g., 360 for a 30-year monthly loan).</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800">Compounding</h4>
                                        <p className="text-sm">How often interest is calculated per year.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 border-t border-slate-100">
                                <NeumorphicButton variant="primary" className="w-full" onClick={() => setShowInstructions(false)}>
                                    Got it!
                                </NeumorphicButton>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Amortization Modal */}
            <AnimatePresence>
                {showAmortization && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                            onClick={() => setShowAmortization(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 50 }}
                            className="fixed inset-4 md:inset-8 bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
                        >
                            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-6 flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">Amortization Schedule</h3>
                                <button
                                    onClick={() => setShowAmortization(false)}
                                    className="text-white hover:text-blue-100 transition-colors"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="flex-1 overflow-auto p-4">
                                <table className="w-full text-sm">
                                    <thead className="sticky top-0 bg-slate-100">
                                        <tr>
                                            <th className="p-3 text-left font-semibold text-slate-700">Period</th>
                                            <th className="p-3 text-right font-semibold text-slate-700">Payment</th>
                                            <th className="p-3 text-right font-semibold text-slate-700">Principal</th>
                                            <th className="p-3 text-right font-semibold text-slate-700">Interest</th>
                                            <th className="p-3 text-right font-semibold text-slate-700">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {amortizationData.slice(0, 100).map((row) => (
                                            <tr key={row.period} className="border-b border-slate-100 hover:bg-slate-50">
                                                <td className="p-3 text-slate-600">{row.period}</td>
                                                <td className="p-3 text-right text-slate-800">{formatCurrency(row.payment)}</td>
                                                <td className="p-3 text-right text-emerald-600">{formatCurrency(row.principal)}</td>
                                                <td className="p-3 text-right text-amber-600">{formatCurrency(row.interest)}</td>
                                                <td className="p-3 text-right font-medium text-slate-800">{formatCurrency(row.balance)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {amortizationData.length > 100 && (
                                    <p className="text-center text-slate-400 py-4">
                                        Showing first 100 of {amortizationData.length} periods
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </PageTransition>
    );
};

export default TVMCalculator;
