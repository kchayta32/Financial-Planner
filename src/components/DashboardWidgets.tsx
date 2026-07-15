import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, CreditCard, PiggyBank, Activity, ChevronRight } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useCalculationHistory, type CalculationHistory } from '@/hooks/useCalculationHistory';
import { useTranslation } from '@/i18n';

interface DashboardWidgetsProps {
    className?: string;
}

const DashboardWidgets: React.FC<DashboardWidgetsProps> = ({ className = '' }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { loadCalculations } = useCalculationHistory();
    const [recentCalculations, setRecentCalculations] = useState<CalculationHistory[]>([]);
    const [stats, setStats] = useState({
        totalCalculations: 0,
        savingsGoals: 0,
        loansTracked: 0,
        retirementPlans: 0,
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await loadCalculations();
                setRecentCalculations(data.slice(0, 5));
                setStats({
                    totalCalculations: data.length,
                    savingsGoals: data.filter(d => d.type === 'compound' || d.type === 'compound_interest').length,
                    loansTracked: data.filter(d => d.type === 'loan').length,
                    retirementPlans: data.filter(d => d.type === 'retirement_planner').length,
                });
            } catch (error) {
                console.error('Failed to load calculations:', error);
            }
        };
        loadData();
    }, []);

    const formatCurrency = (value: number) => {
        if (value >= 1000000) return `฿${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `฿${(value / 1000).toFixed(0)}K`;
        return `฿${value}`;
    };

    // Mini chart data for visual appeal
    const miniChartData = [
        { value: 30 }, { value: 45 }, { value: 35 }, { value: 55 },
        { value: 40 }, { value: 65 }, { value: 50 }, { value: 70 }
    ];

    const quickActions = [
        {
            icon: <Target className="w-5 h-5" />,
            label: t('savingsGoal'),
            path: '/savings-goal',
            color: 'from-blue-500 to-indigo-600',
            bgLight: 'bg-blue-50 dark:bg-blue-900/20',
        },
        {
            icon: <PiggyBank className="w-5 h-5" />,
            label: t('retirementPlanner'),
            path: '/retirement',
            color: 'from-rose-500 to-pink-600',
            bgLight: 'bg-rose-50 dark:bg-rose-900/20',
        },
        {
            icon: <CreditCard className="w-5 h-5" />,
            label: t('creditCardPayoff'),
            path: '/credit-card',
            color: 'from-orange-500 to-red-600',
            bgLight: 'bg-orange-50 dark:bg-orange-900/20',
        },
    ];

    const statCards = [
        {
            label: 'Total Calculations',
            value: stats.totalCalculations,
            icon: <Activity className="w-4 h-4" />,
            color: 'text-primary-600 dark:text-primary-400',
            bg: 'bg-primary-50 dark:bg-primary-900/20',
        },
        {
            label: 'Savings Goals',
            value: stats.savingsGoals,
            icon: <Target className="w-4 h-4" />,
            color: 'text-indigo-600 dark:text-indigo-400',
            bg: 'bg-indigo-50 dark:bg-indigo-900/20',
        },
        {
            label: 'Loans Tracked',
            value: stats.loansTracked,
            icon: <CreditCard className="w-4 h-4" />,
            color: 'text-sky-600 dark:text-sky-400',
            bg: 'bg-sky-50 dark:bg-sky-900/20',
        },
    ];

    const pieData = [
        { name: 'Investments', value: stats.savingsGoals + stats.retirementPlans, color: '#10b981' },
        { name: 'Loans', value: stats.loansTracked, color: '#3b82f6' },
        { name: 'Other', value: Math.max(0, stats.totalCalculations - stats.savingsGoals - stats.retirementPlans - stats.loansTracked), color: '#8b5cf6' },
    ].filter(d => d.value > 0);

    return (
        <div className={`space-y-6 ${className}`}>
            {/* Quick Stats Row */}
            {stats.totalCalculations > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-3 gap-3"
                >
                    {statCards.map((stat, idx) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.15 + idx * 0.05 }}
                            className={`${stat.bg} rounded-2xl p-3 text-center`}
                        >
                            <div className={`inline-flex items-center justify-center w-8 h-8 rounded-xl ${stat.bg} ${stat.color} mb-1`}>
                                {stat.icon}
                            </div>
                            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{stat.label}</p>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Quick Actions
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {quickActions.map((action, idx) => (
                        <motion.button
                            key={action.path}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 + idx * 0.05 }}
                            onClick={() => navigate(action.path)}
                            className={`${action.bgLight} p-4 rounded-2xl text-center transition-shadow hover:shadow-lg`}
                        >
                            <motion.div
                                className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${action.color} text-white flex items-center justify-center mb-2 shadow-lg`}
                                whileHover={{ rotate: 5 }}
                            >
                                {action.icon}
                            </motion.div>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{action.label}</p>
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* Activity Chart */}
            {stats.totalCalculations > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-3xl p-4 shadow-lg relative overflow-hidden"
                >
                    {/* Background decoration */}
                    <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/10 rounded-full" />

                    <div className="flex items-center justify-between mb-3 relative z-10">
                        <div>
                            <p className="text-white/70 text-xs">Your Activity</p>
                            <p className="text-white font-bold text-2xl">{stats.totalCalculations} Calculations</p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate('/history')}
                            className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </motion.button>
                    </div>

                    <div className="h-16 relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={miniChartData}>
                                <defs>
                                    <linearGradient id="miniGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ffffff" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="rgba(255,255,255,0.8)"
                                    strokeWidth={2}
                                    fill="url(#miniGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category breakdown */}
                    {pieData.length > 0 && (
                        <div className="flex gap-4 mt-3 relative z-10">
                            {pieData.map((item) => (
                                <div key={item.name} className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-white/80 text-xs">{item.name} ({item.value})</span>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            )}

            {/* Recent Calculations */}
            {recentCalculations.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Recent Activity</h3>
                        <motion.button
                            whileHover={{ x: 3 }}
                            onClick={() => navigate('/history')}
                            className="text-xs text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1"
                        >
                            View All <ChevronRight className="w-3 h-3" />
                        </motion.button>
                    </div>
                    <div className="space-y-2">
                        {recentCalculations.slice(0, 3).map((calc, idx) => (
                            <motion.div
                                key={calc.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.45 + idx * 0.05 }}
                                className="flex items-center gap-3 p-3 bg-white/80 dark:bg-slate-800/50 rounded-xl"
                            >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${calc.type === 'loan' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                    calc.type === 'retirement_planner' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400' :
                                        'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                                    }`}>
                                    {calc.type === 'loan' ? <CreditCard className="w-4 h-4" /> :
                                        calc.type === 'retirement_planner' ? <Target className="w-4 h-4" /> :
                                            <PiggyBank className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate capitalize">
                                        {calc.type.replace('_', ' ')}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        {new Date(calc.timestamp).toLocaleDateString('th-TH')}
                                    </p>
                                </div>
                                <p className="text-sm font-bold text-primary-600 dark:text-primary-400">
                                    {Object.values(calc.outputs)[0] ? formatCurrency(Number(Object.values(calc.outputs)[0]) || 0) : '-'}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default DashboardWidgets;
