import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';

import Card from '../components/ui/Card';
import formatCurrency from '../utils/formatCurrency';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Bell, Eye, EyeOff, ArrowRightCircle, ArrowLeftCircle } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
    const { transactions, goals, bills, budgets, accounts, loading } = useData();
    const { theme } = useTheme();
    const [isBalanceVisible, setIsBalanceVisible] = useState(false);
    const [isIncomeVisible, setIsIncomeVisible] = useState(false);
    const [isExpenseVisible, setIsExpenseVisible] = useState(false);
    const [selectedAccountId, setSelectedAccountId] = useState('all');

    const filteredTransactions = useMemo(() => {
        if (selectedAccountId === 'all') {
            return transactions;
        }
        return transactions.filter(t => t.accountId === selectedAccountId);
    }, [transactions, selectedAccountId]);

    const monthlySpending = useMemo(() => {
        const spending = {};
        if (!budgets) return spending;
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        budgets.forEach(budget => {
            const spent = filteredTransactions
                .filter(t => 
                    t.category === budget.category &&
                    t.type === 'expense' &&
                    new Date(t.date).getMonth() === currentMonth &&
                    new Date(t.date).getFullYear() === currentYear
                )
                .reduce((sum, t) => sum + t.amount, 0);
            spending[budget.id] = spent;
        });
        return spending;
    }, [filteredTransactions, budgets]);

    const totalIncome = useMemo(() => 
        filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0),
    [filteredTransactions]);

    const totalExpense = useMemo(() =>
        filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0),
    [filteredTransactions]);
    
    const balance = useMemo(() => {
        if (selectedAccountId === 'all') {
            return accounts.reduce((acc, account) => acc + (account.balance || 0), 0);
        }
        const selectedAccount = accounts.find(a => a.id === selectedAccountId);
        return selectedAccount ? selectedAccount.balance : 0;
    }, [accounts, selectedAccountId]);

    const expenseByCategory = useMemo(() => 
        filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {}),
    [filteredTransactions]);

    const recentTransactions = useMemo(() => 
        [...filteredTransactions].sort((a, b) => b.date - a.date).slice(0, 4),
    [filteredTransactions]);

    const upcomingBills = useMemo(() => 
        [...bills]
            .filter(b => !b.isPaid && new Date(b.dueDate) >= new Date())
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .slice(0, 3),
    [bills]);

    const pieData = useMemo(() => ({
        labels: Object.keys(expenseByCategory),
        datasets: [{
            data: Object.values(expenseByCategory),
            backgroundColor: ['#91ffccff', '#74c6f2ff', '#eebe86ff','#77f67dff','#99abf5ff', '#f99bd0ff', '#f68282ff'],
            hoverBackgroundColor: ['#3fffb2ff', '#33b6f2ff', '#faa041ff', '#43ed4cff', '#3251ebff', '#f648a8ff', '#f15b5bff']
        }]
    }), [expenseByCategory]);
    
    const pieOptions = useMemo(() => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    color: theme === 'dark' ? '#f3f4f6' : '#374151',
                    padding: 20,
                }
            },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        return `${label}: ${formatCurrency(value)}`;
                    }
                }
            }
        }
    }), [theme]);

    

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
                <select 
                    value={selectedAccountId} 
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="block w-48 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 dark:text-white"
                >
                    <option value="all">All Accounts</option>
                    {accounts.map(account => (
                        <option key={account.id} value={account.id}>{account.name}</option>
                    ))}
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                 <Card className="bg-gradient-to-br from-green-200 to-green-300 text-green-800">
                    <div className="flex items-center space-x-4">
                        <div className="bg-white/40 p-3 rounded-full"><ArrowRightCircle size={24} /></div>
                        <button
                            type="button"
                            onClick={() => setIsIncomeVisible(!isIncomeVisible)}
                            className="cursor-pointer min-w-0 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-lg -m-1 p-1"
                            aria-label={`Total Income ${isIncomeVisible ? formatCurrency(totalIncome) : 'Hidden'}. Click to ${isIncomeVisible ? 'hide' : 'show'}.`}
                        >
                            <div className="flex items-center space-x-2">
                                <p className="text-lg">Total Income</p>
                                {isIncomeVisible ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}
                            </div>
                            <p className="text-3xl font-bold break-words" aria-hidden="true">
                                {isIncomeVisible ? formatCurrency(totalIncome) : '******'}
                            </p>
                        </button>
                    </div>
                </Card>
                <Card className="bg-gradient-to-br from-red-200 to-red-300 text-red-800">
                    <div className="flex items-center space-x-4">
                        <div className="bg-white/40 p-3 rounded-full"><ArrowLeftCircle size={24} /></div>
                        <button
                            type="button"
                            onClick={() => setIsExpenseVisible(!isExpenseVisible)}
                            className="cursor-pointer min-w-0 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-lg -m-1 p-1"
                            aria-label={`Total Expense ${isExpenseVisible ? formatCurrency(totalExpense) : 'Hidden'}. Click to ${isExpenseVisible ? 'hide' : 'show'}.`}
                        >
                            <div className="flex items-center space-x-2">
                                <p className="text-lg">Total Expense</p>
                                {isExpenseVisible ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}
                            </div>
                            <p className="text-3xl font-bold break-words" aria-hidden="true">
                                {isExpenseVisible ? formatCurrency(totalExpense) : '******'}
                            </p>
                        </button>
                    </div>
                </Card>
                <Card className="bg-gradient-to-br from-indigo-200 to-purple-300 text-indigo-800">
                    <div className="flex items-center space-x-4">
                        <div className="bg-white/40 p-3 rounded-full flex items-center justify-center w-12 h-12">
                            <span className="text-2xl font-bold">Rp</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                            className="cursor-pointer min-w-0 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-lg -m-1 p-1"
                            aria-label={`Balance ${isBalanceVisible ? formatCurrency(balance) : 'Hidden'}. Click to ${isBalanceVisible ? 'hide' : 'show'}.`}
                        >
                            <div className="flex items-center space-x-2">
                                <p className="text-lg">Balance</p>
                                {isBalanceVisible ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}
                            </div>
                            <p className="text-3xl font-bold break-words" aria-hidden="true">
                                {isBalanceVisible ? formatCurrency(balance) : '******'}
                            </p>
                        </button>
                    </div>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-200 to-orange-300 text-yellow-800">
                    <div className="flex items-center space-x-4">
                        <div className="bg-white/40 p-3 rounded-full"><Bell size={24} /></div>
                        <div className="min-w-0">
                            <p className="text-lg">Upcoming Bills</p>
                            <p className="text-3xl font-bold break-words">{upcomingBills.length}</p>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-2">
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Expense by Category</h2>
                    {pieData.datasets[0].data.length > 0 ? (
                        <div style={{ height: '300px' }}>
                           <Pie data={pieData} options={pieOptions} />
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-12">No expense data to display.</p>
                    )}
                </Card>
                <Card className="lg:col-span-3">
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Recent Transactions</h2>
                    <div className="space-y-3">
                        {recentTransactions.length > 0 ? recentTransactions.map(t => (
                            <div key={t.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className={`p-2 rounded-full ${t.type === 'income' ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300' : 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300'}`}>
                                        {t.type === 'income' ? <ArrowRightCircle size={16} /> : <ArrowLeftCircle size={16} />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">{t.description}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{t.date.toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <p className={`font-bold ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                    {formatCurrency(t.amount)}
                                </p>
                            </div>
                        )) : <p className="text-center text-gray-500 dark:text-gray-400 py-12">No recent transactions.</p>}
                    </div>
                </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Financial Goals</h2>
                    <div className="space-y-4">
                        {goals.length > 0 ? goals.slice(0,3).map(goal => (
                            <div key={goal.id}>
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-semibold text-gray-700 dark:text-gray-200">{goal.name}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{formatCurrency(goal.currentAmount || 0)} / {formatCurrency(goal.targetAmount)}</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full" style={{ width: `${((goal.currentAmount || 0) / goal.targetAmount) * 100}%` }}></div>
                                </div>
                            </div>
                        )) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">You haven't set any goals yet.</p>}
                    </div>
                </Card>
                <Card>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Active Budgets</h2>
                    <div className="space-y-4">
                        {budgets && budgets.length > 0 ? budgets.slice(0, 3).map(budget => {
                            const spentAmount = monthlySpending[budget.id] || 0;
                            const progress = budget.limit > 0 ? (spentAmount / budget.limit) * 100 : 0;
                            const progressColor = progress > 100 ? 'bg-red-500' : 'bg-gradient-to-r from-sky-500 to-cyan-600';
                            return (
                                <div key={budget.id}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-semibold text-gray-700 dark:text-gray-200">{budget.name}</span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">{formatCurrency(spentAmount)} / {formatCurrency(budget.limit)}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                        <div className={`${progressColor} h-4 rounded-full`} style={{ width: `${Math.min(progress, 100)}%` }}></div>
                                    </div>
                                </div>
                            )
                        }) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">No active budgets for this month.</p>}
                    </div>
                </Card>
                <Card>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Upcoming Bills</h2>
                    <div className="space-y-3">
                        {upcomingBills.length > 0 ? upcomingBills.map(bill => (
                            <div key={bill.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-gray-100">{bill.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Due: {new Date(bill.dueDate).toLocaleDateString()}</p>
                                </div>
                                <p className="font-bold text-orange-500">{formatCurrency(bill.amount)}</p>
                            </div>
                        )) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">No upcoming bills. You're all caught up!</p>}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;