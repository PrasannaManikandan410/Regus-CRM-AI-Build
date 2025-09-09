import type { Contact, KpiData, Activity, Deal, Task, User, SalesData } from '../types';

// --- MOCK DATA STORE ---

let mockUsers: User[] = [
    { name: 'Admin User', email: 'admin@regus.com', role: 'admin', avatarUrl: 'https://i.pravatar.cc/150?u=admin' },
    { name: 'John Member', email: 'member@regus.com', role: 'member', avatarUrl: 'https://i.pravatar.cc/150?u=john' },
    { name: 'Jane Member', email: 'jane.m@regus.com', role: 'member', avatarUrl: 'https://i.pravatar.cc/150?u=jane' },
];

let mockContacts: Contact[] = Array.from({ length: 50 }, (_, i) => {
    const statuses: Contact['status'][] = ['lead', 'customer', 'prospect'];
    return {
        id: i + 1,
        name: `Contact ${i + 1}`,
        email: `contact${i + 1}@example.com`,
        phone: `(555) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        company: `Company ${String.fromCharCode(65 + (i % 26))}`,
        status: statuses[i % statuses.length],
        lastContacted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        avatarUrl: `https://i.pravatar.cc/150?u=contact${i + 1}`,
    };
});

let mockDeals: Deal[] = Array.from({ length: 30 }, (_, i) => {
    const stages: Deal['stage'][] = ['New', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
    const contact = mockContacts[i % mockContacts.length];
    return {
        id: i + 1,
        title: `Deal for ${contact.company}`,
        contactName: contact.name,
        company: contact.company,
        value: Math.floor(Math.random() * 10000) + 500,
        stage: stages[i % stages.length],
        closeDate: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
});

let mockTasks: Task[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: Task['status'][] = ['To Do', 'In Progress', 'Done'];
    const contact = mockContacts[i % mockContacts.length];
    return {
        id: i + 1,
        title: `Follow up with ${contact.name}`,
        contactName: contact.name,
        dueDate: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: statuses[i % statuses.length],
    };
});

const mockKpis: KpiData[] = [
    { title: 'New Contacts', value: '1,250', change: '+12.5%', changeType: 'increase', icon: 'Users' },
    { title: 'Pipeline Value', value: '$250,600', change: '+8.2%', changeType: 'increase', icon: 'Briefcase' },
    { title: 'Deals Closed', value: '89', change: '-2.1%', changeType: 'decrease', icon: 'TrendingUp' },
    { title: 'Tasks Completed', value: '124', change: '+5.7%', changeType: 'increase', icon: 'CheckSquare' },
];

const mockActivities: Activity[] = [
    { id: 1, type: 'email', contactName: 'Alex Johnson', summary: 'Sent follow-up email regarding proposal.', date: '2 hours ago' },
    { id: 2, type: 'call', contactName: 'Maria Garcia', summary: 'Had a discovery call about new features.', date: 'Yesterday' },
    { id: 3, type: 'meeting', contactName: 'Sam Wilson', summary: 'Project kickoff meeting with stakeholders.', date: '3 days ago' },
    { id: 4, type: 'email', contactName: 'Li Wei', summary: 'Replied to inquiry about pricing.', date: '3 days ago' },
    { id: 5, type: 'call', contactName: 'John Doe', summary: 'Checked in on progress for Q3 goals.', date: 'Last week' },
];

const salesChartData: SalesData[] = [
    { name: 'Jan', sales: 4000, goal: 4200, trend: 3800 },
    { name: 'Feb', sales: 3000, goal: 3500, trend: 3900 },
    { name: 'Mar', sales: 5000, goal: 4800, trend: 4100 },
    { name: 'Apr', sales: 4500, goal: 4600, trend: 4400 },
    { name: 'May', sales: 6000, goal: 5500, trend: 4800 },
    { name: 'Jun', sales: 5500, goal: 5800, trend: 5200 },
];

const dealsByStageData = [
    { name: 'New', value: 4 },
    { name: 'Qual.', value: 6 },
    { name: 'Proposal', value: 8 },
    { name: 'Nego.', value: 3 },
];

const leadSourceData = [
    { name: 'Organic', value: 400 },
    { name: 'Referral', value: 300 },
    { name: 'Paid Ads', value: 300 },
    { name: 'Social', value: 200 },
];

// --- MOCK API FUNCTIONS ---

const SIMULATED_DELAY = 500; // 500ms delay

const mockRequest = <T>(data: T): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(JSON.parse(JSON.stringify(data))); // Deep copy to simulate real API call
        }, SIMULATED_DELAY);
    });
}

// READ operations
export const fetchContacts = (): Promise<Contact[]> => mockRequest(mockContacts);
export const fetchDeals = (): Promise<Deal[]> => mockRequest(mockDeals);
export const fetchTasks = (): Promise<Task[]> => mockRequest(mockTasks);
export const fetchUsers = (): Promise<User[]> => mockRequest(mockUsers);
export const fetchDashboardData = () => mockRequest({
    kpis: mockKpis,
    activities: mockActivities,
    salesData: salesChartData
});
export const fetchReportsData = () => mockRequest({
    dealsByStageData,
    leadSourceData
});

// CREATE operations
export const addUser = (userData: Omit<User, 'avatarUrl'>): Promise<User[]> => {
    const newUser: User = {
        ...userData,
        avatarUrl: `https://i.pravatar.cc/150?u=${userData.email}`
    };
    mockUsers.push(newUser);
    return mockRequest(mockUsers);
};

export const addContact = (contactData: Omit<Contact, 'id' | 'lastContacted'>): Promise<Contact[]> => {
    const newContact: Contact = {
        ...contactData,
        id: mockContacts.length > 0 ? Math.max(...mockContacts.map(c => c.id)) + 1 : 1,
        lastContacted: new Date().toISOString().split('T')[0],
        avatarUrl: `https://i.pravatar.cc/150?u=${contactData.email}`
    };
    mockContacts.push(newContact);
    return mockRequest(mockContacts);
};

export const addDeal = (dealData: Omit<Deal, 'id' | 'closeDate'>): Promise<Deal[]> => {
    const newDeal: Deal = {
        ...dealData,
        id: mockDeals.length > 0 ? Math.max(...mockDeals.map(d => d.id)) + 1 : 1,
        closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
    mockDeals.push(newDeal);
    return mockRequest(mockDeals);
};

export const addTask = (taskData: Omit<Task, 'id'>): Promise<Task[]> => {
    const newTask: Task = {
        ...taskData,
        id: mockTasks.length > 0 ? Math.max(...mockTasks.map(t => t.id)) + 1 : 1,
    };
    mockTasks.push(newTask);
    return mockRequest(mockTasks);
};

// --- AUTHENTICATION ---
export type LoginCredentials = { email: string, password?: string };

export const login = ({ email, password }: LoginCredentials): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (foundUser) {
                resolve(foundUser);
            } else {
                reject(new Error("Invalid credentials. Please try again."));
            }
        }, SIMULATED_DELAY);
    });
};