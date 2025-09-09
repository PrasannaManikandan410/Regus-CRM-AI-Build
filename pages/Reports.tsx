
import React, { useState, useEffect } from 'react';
import * as Recharts from 'recharts';
import { useTheme } from '../contexts/ThemeContext';
import * as api from '../services/apiService';
import * as icons from 'lucide-react';

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" />
    </div>
);

const ChartContainer: React.FC<{ title: string, children: React.ReactNode, loading: boolean }> = ({ title, children, loading }) => (
    <div className="bg-white dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-800 min-h-[360px]">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{title}</h2>
        {loading ? <LoadingSpinner /> : children}
    </div>
)

export const Reports: React.FC = () => {
    const { theme } = useTheme();
    const [dealsByStage, setDealsByStage] = useState<any[]>([]);
    const [leadSource, setLeadSource] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const COLORS_LIGHT = ['#171717', '#525252', '#a3a3a3', '#d4d4d4'];
    const COLORS_DARK = ['#fafafa', '#d4d4d4', '#737373', '#404040'];
    const COLORS = theme === 'dark' ? COLORS_DARK : COLORS_LIGHT;
    const barColor = theme === 'dark' ? '#f5f5f5' : '#171717';

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const data = await api.fetchReportsData();
                setDealsByStage(data.dealsByStageData);
                setLeadSource(data.leadSourceData);
            } catch (err) {
                setError("Failed to fetch reports data.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (error) {
        return <div className="text-red-500 text-center">{error}</div>;
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartContainer title="Deals by Stage" loading={loading}>
                    <Recharts.ResponsiveContainer width="100%" height={300}>
                        <Recharts.BarChart data={dealsByStage}>
                            <Recharts.CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#262626' : '#e5e5e5'} />
                            <Recharts.XAxis dataKey="name" tick={{ fill: theme === 'dark' ? '#a3a3a3' : '#525252' }} />
                            <Recharts.YAxis tick={{ fill: theme === 'dark' ? '#a3a3a3' : '#525252' }} />
                            <Recharts.Tooltip
                                contentStyle={{
                                    backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
                                    borderColor: theme === 'dark' ? '#262626' : '#e5e5e5'
                                }}
                            />
                            <Recharts.Bar dataKey="value" fill={barColor} radius={[4, 4, 0, 0]} />
                        </Recharts.BarChart>
                    </Recharts.ResponsiveContainer>
                </ChartContainer>
                <ChartContainer title="Lead Source" loading={loading}>
                    <Recharts.ResponsiveContainer width="100%" height={300}>
                        <Recharts.PieChart>
                            <Recharts.Pie
                                data={leadSource}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                // Fix: Added 'any' type to destructuring to resolve TypeScript error on 'percent' property.
                                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {leadSource.map((entry, index) => (
                                    <Recharts.Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Recharts.Pie>
                            <Recharts.Tooltip
                                contentStyle={{
                                    backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
                                    borderColor: theme === 'dark' ? '#262626' : '#e5e5e5'
                                }}
                            />
                        </Recharts.PieChart>
                    </Recharts.ResponsiveContainer>
                </ChartContainer>
            </div>
        </div>
    );
};