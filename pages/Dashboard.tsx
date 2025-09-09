import React, { useState, useEffect } from 'react';
import * as Recharts from 'recharts';
import type { KpiData, Activity, SalesData, DashboardPreferences } from '../types';
import * as icons from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import * as api from '../services/apiService';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

const iconMap: { [key: string]: React.ElementType } = {
    Users: icons.Users,
    Briefcase: icons.Briefcase,
    TrendingUp: icons.TrendingUp,
    CheckSquare: icons.CheckSquare,
};

const KpiCard: React.FC<KpiData> = ({ title, value, change, changeType, icon }) => {
    const ChangeIcon = changeType === 'increase' ? icons.ArrowUp : icons.ArrowDown;
    const Icon = iconMap[icon];
    if (!Icon) return null;

    return (
        <div className="bg-white dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-full">
                    <Icon className="h-6 w-6 text-gray-600 dark:text-gray-300" />
                </div>
            </div>
            <p className="mt-2 text-sm flex items-center text-gray-500 dark:text-gray-400">
                {changeType !== 'neutral' && <ChangeIcon className="h-4 w-4 mr-1" />}
                {change} vs last month
            </p>
        </div>
    );
};

const RecentActivityItem: React.FC<{activity: Activity}> = ({ activity }) => {
    const iconMap = {
        email: <icons.Mail className="h-5 w-5 text-gray-500" />,
        call: <icons.Phone className="h-5 w-5 text-gray-500" />,
        meeting: <icons.Users className="h-5 w-5 text-gray-500" />,
    };

    return (
        <div className="flex items-start space-x-4 py-3">
             <div className="flex-shrink-0 bg-gray-100 dark:bg-gray-800/50 p-2 rounded-full">
                {iconMap[activity.type]}
            </div>
            <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {activity.summary}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    With {activity.contactName} &middot; {activity.date}
                </p>
            </div>
            <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <icons.MoreHorizontal size={20} />
            </button>
        </div>
    );
};

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" />
    </div>
);

const CardContainer: React.FC<{ title: string, children: React.ReactNode, loading: boolean }> = ({ title, children, loading }) => (
    <div className="bg-white dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-800 min-h-[300px]">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{title}</h2>
        {loading ? <LoadingSpinner /> : children}
    </div>
)

interface CustomizeDashboardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newPreferences: DashboardPreferences) => void;
    allKpiTitles: string[];
    allReportTitles: string[];
    currentPreferences: DashboardPreferences;
}

const CustomizeDashboardModal: React.FC<CustomizeDashboardModalProps> = ({
    isOpen,
    onClose,
    onSave,
    allKpiTitles,
    allReportTitles,
    currentPreferences
}) => {
    const [selectedKpis, setSelectedKpis] = useState(new Set(currentPreferences.visibleKpis));
    const [selectedReports, setSelectedReports] = useState(new Set(currentPreferences.visibleReports));

    useEffect(() => {
        if (isOpen) {
            setSelectedKpis(new Set(currentPreferences.visibleKpis));
            setSelectedReports(new Set(currentPreferences.visibleReports));
        }
    }, [isOpen, currentPreferences]);

    const handleKpiChange = (title: string, checked: boolean) => {
        const newSet = new Set(selectedKpis);
        if (checked) {
            newSet.add(title);
        } else {
            newSet.delete(title);
        }
        setSelectedKpis(newSet);
    };

    const handleReportChange = (title: string, checked: boolean) => {
        const newSet = new Set(selectedReports);
        if (checked) {
            newSet.add(title);
        } else {
            newSet.delete(title);
        }
        setSelectedReports(newSet);
    };

    const handleSave = () => {
        onSave({
            visibleKpis: Array.from(selectedKpis),
            visibleReports: Array.from(selectedReports),
        });
    };
    
    const CheckboxItem: React.FC<{id: string, label: string, checked: boolean, onChange: (checked: boolean) => void}> = ({ id, label, checked, onChange }) => (
        <label htmlFor={id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={e => onChange(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 focus:ring-gray-500 bg-gray-100 dark:bg-gray-900"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        </label>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Customize Dashboard">
            <div className="space-y-6">
                <div>
                    <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-2">KPI Cards</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {allKpiTitles.map(title => (
                           <CheckboxItem
                                key={title}
                                id={`kpi-${title}`}
                                label={title}
                                checked={selectedKpis.has(title)}
                                onChange={(checked) => handleKpiChange(title, checked)}
                           />
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-2">Reports & Widgets</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {allReportTitles.map(title => (
                            <CheckboxItem
                                key={title}
                                id={`report-${title}`}
                                label={title}
                                checked={selectedReports.has(title)}
                                onChange={(checked) => handleReportChange(title, checked)}
                           />
                        ))}
                    </div>
                </div>
                 <div className="flex justify-end space-x-2 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="button" onClick={handleSave}>Save Preferences</Button>
                </div>
            </div>
        </Modal>
    );
};


export const Dashboard: React.FC = () => {
    const { theme } = useTheme();
    const barColor = theme === 'dark' ? '#f5f5f5' : '#171717';
    const goalColor = theme === 'dark' ? '#a3a3a3' : '#737373';
    const trendColor = theme === 'dark' ? '#525252' : '#a3a3a3';

    const [kpis, setKpis] = useState<KpiData[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [salesData, setSalesData] = useState<SalesData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const DASHBOARD_PREFERENCES_KEY = 'dashboardPreferences';
    const allReportTitles = ['Sales Performance', 'Recent Activity'];
    
    const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);
    const [preferences, setPreferences] = useState<DashboardPreferences | null>(null);
    const [allKpiTitles, setAllKpiTitles] = useState<string[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const data = await api.fetchDashboardData();
                setKpis(data.kpis);
                setActivities(data.activities);
                setSalesData(data.salesData);

                const kpiTitles = data.kpis.map(kpi => kpi.title);
                setAllKpiTitles(kpiTitles);

                const savedPrefsString = localStorage.getItem(DASHBOARD_PREFERENCES_KEY);
                if (savedPrefsString) {
                    setPreferences(JSON.parse(savedPrefsString));
                } else {
                    setPreferences({
                        visibleKpis: kpiTitles,
                        visibleReports: allReportTitles,
                    });
                }
            } catch (err) {
                setError("Failed to fetch dashboard data.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSavePreferences = (newPreferences: DashboardPreferences) => {
        setPreferences(newPreferences);
        localStorage.setItem(DASHBOARD_PREFERENCES_KEY, JSON.stringify(newPreferences));
        setIsCustomizeModalOpen(false);
    };

    if (error) {
        return <div className="text-red-500">Error: {error}</div>;
    }

    const visibleReports = preferences ? allReportTitles.filter(title => preferences.visibleReports.includes(title)) : [];
    
    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                <Button variant="secondary" onClick={() => setIsCustomizeModalOpen(true)}>
                    <icons.Settings className="h-4 w-4 mr-2" />
                    Customize
                </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading ? (
                    Array.from({length: 4}).map((_, i) => <div key={i} className="bg-white dark:bg-gray-900/50 p-6 rounded-lg border border-gray-200 dark:border-gray-800 h-[125px] animate-pulse"></div>)
                ) : (
                    preferences && kpis
                        .filter(kpi => preferences.visibleKpis.includes(kpi.title))
                        .map(kpi => <KpiCard key={kpi.title} {...kpi} />)
                )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {visibleReports.includes('Sales Performance') && (
                    <div className={visibleReports.length === 1 ? "lg:col-span-3" : "lg:col-span-2"}>
                        <CardContainer title="Sales Performance" loading={loading}>
                            <Recharts.ResponsiveContainer width="100%" height={300}>
                                <Recharts.ComposedChart data={salesData}>
                                    <Recharts.CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#262626' : '#e5e5e5'} />
                                    <Recharts.XAxis dataKey="name" tick={{ fill: theme === 'dark' ? '#a3a3a3' : '#525252' }} />
                                    <Recharts.YAxis tick={{ fill: theme === 'dark' ? '#a3a3a3' : '#525252' }} />
                                    <Recharts.Tooltip
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
                                            borderColor: theme === 'dark' ? '#262626' : '#e5e5e5'
                                        }}
                                    />
                                    <Recharts.Legend />
                                    <Recharts.Bar dataKey="sales" fill={barColor} radius={[4, 4, 0, 0]} name="Actual Sales" />
                                    <Recharts.Line type="monotone" dataKey="goal" stroke={goalColor} strokeWidth={2} name="Sales Goal" dot={false}/>
                                    <Recharts.Line type="monotone" dataKey="trend" stroke={trendColor} strokeDasharray="5 5" name="Trend" dot={false}/>
                                </Recharts.ComposedChart>
                            </Recharts.ResponsiveContainer>
                        </CardContainer>
                    </div>
                )}
                 {visibleReports.includes('Recent Activity') && (
                     <div className={visibleReports.length === 1 ? "lg:col-span-3" : ""}>
                        <CardContainer title="Recent Activity" loading={loading}>
                            <div className="space-y-2 divide-y divide-gray-200 dark:divide-gray-700">
                                {activities.map(activity => <RecentActivityItem key={activity.id} activity={activity} />)}
                            </div>
                        </CardContainer>
                    </div>
                )}
            </div>
            {preferences && (
                 <CustomizeDashboardModal
                    isOpen={isCustomizeModalOpen}
                    onClose={() => setIsCustomizeModalOpen(false)}
                    onSave={handleSavePreferences}
                    allKpiTitles={allKpiTitles}
                    allReportTitles={allReportTitles}
                    currentPreferences={preferences}
                />
            )}
        </div>
    );
};