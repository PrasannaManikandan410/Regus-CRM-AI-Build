import React, { useState, useMemo, useEffect } from 'react';
import type { Task, Contact } from '../types';
import * as icons from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import * as api from '../services/apiService';

type SortKey = keyof Task;
type SortOrder = 'asc' | 'desc';

const statusStyles = {
    'Done': 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    'In Progress': 'border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300',
    'To Do': 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const TaskTable: React.FC<{ 
    tasks: Task[]; 
    onSort: (key: SortKey) => void;
    sortConfig: { key: SortKey; order: SortOrder } | null;
}> = ({ tasks, onSort, sortConfig }) => {
    const SortableHeader: React.FC<{ sortKey: SortKey, children: React.ReactNode }> = ({ sortKey, children }) => {
        const isSorted = sortConfig?.key === sortKey;
        const Icon = isSorted ? (sortConfig?.order === 'asc' ? icons.ChevronUp : icons.ChevronDown) : null;
        return (
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                <div className="flex items-center cursor-pointer select-none" onClick={() => onSort(sortKey)}>
                    {children}
                    {Icon && <Icon className="ml-1 h-4 w-4" />}
                </div>
            </th>
        );
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                        <SortableHeader sortKey="title">Task</SortableHeader>
                        <SortableHeader sortKey="contactName">Associated Contact</SortableHeader>
                        <SortableHeader sortKey="status">Status</SortableHeader>
                        <SortableHeader sortKey="dueDate">Due Date</SortableHeader>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-black divide-y divide-gray-200 dark:divide-gray-700">
                    {tasks.map((task) => (
                        <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{task.title}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{task.contactName}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[task.status]}`}>
                                    {task.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{task.dueDate}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const TaskCards: React.FC<{ tasks: Task[] }> = ({ tasks }) => (
    <div className="grid grid-cols-1 gap-4">
        {tasks.map(task => (
            <div key={task.id} className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{task.title}</p>
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[task.status]}`}>
                        {task.status}
                    </span>
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    <p>For: {task.contactName}</p>
                    <p>Due: {task.dueDate}</p>
                </div>
            </div>
        ))}
    </div>
);

const AddTaskForm: React.FC<{
    onAdd: (task: Omit<Task, 'id' | 'contactName'> & { contactId: number }) => void,
    onCancel: () => void,
    contacts: Contact[]
}> = ({ onAdd, onCancel, contacts }) => {
    const [title, setTitle] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [status, setStatus] = useState<Task['status']>('To Do');
    const [contactId, setContactId] = useState<string>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!contactId) {
            alert("Please select a contact.");
            return;
        }
        onAdd({ title, dueDate, status, contactId: Number(contactId) });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="title" label="Task Title" type="text" value={title} onChange={e => setTitle(e.target.value)} required />
            <Input id="dueDate" label="Due Date" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
            <Select id="status" label="Status" value={status} onChange={e => setStatus(e.target.value as Task['status'])} required>
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
            </Select>
            <Select id="contact" label="Contact" value={contactId} onChange={e => setContactId(e.target.value)} required>
                <option value="" disabled>Select a contact</option>
                {contacts.map(contact => <option key={contact.id} value={contact.id}>{contact.name}</option>)}
            </Select>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Add Task</Button>
            </div>
        </form>
    );
};

export const Tasks: React.FC = () => {
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; order: SortOrder } | null>({ key: 'dueDate', order: 'asc' });
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [tasksData, contactsData] = await Promise.all([
                    api.fetchTasks(),
                    api.fetchContacts()
                ]);
                setAllTasks(tasksData);
                setContacts(contactsData);
            } catch (err) {
                setError("Failed to fetch data.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredTasks = useMemo(() => {
        let filtered = allTasks.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()));
        
        if (sortConfig !== null) {
            const sorted = [...filtered];
            sorted.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.order === 'asc' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.order === 'asc' ? 1 : -1;
                return 0;
            });
            return sorted;
        }
        return filtered;
    }, [allTasks, searchTerm, sortConfig]);

    const handleSort = (key: SortKey) => {
        let order: SortOrder = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.order === 'asc') {
            order = 'desc';
        }
        setSortConfig({ key, order });
    };

    const handleAddTask = async (newTaskData: Omit<Task, 'id' | 'contactName'> & { contactId: number }) => {
        try {
            const contact = contacts.find(c => c.id === newTaskData.contactId);
            if (!contact) throw new Error("Contact not found");

            const taskToAdd = { ...newTaskData, contactName: contact.name };
            const updatedTasks = await api.addTask(taskToAdd);
            setAllTasks(updatedTasks);
            setIsAddModalOpen(false);
        } catch (error) {
            console.error("Failed to add task", error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Tasks</h1>
                <Button onClick={() => setIsAddModalOpen(true)}><icons.Plus className="h-4 w-4 mr-2" /> Add Task</Button>
            </div>
            
            <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                <div className="relative w-full">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <icons.Search className="h-5 w-5 text-gray-400" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center p-8"><icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" /></div>
            ) : error ? (
                <div className="text-red-500 text-center">{error}</div>
            ) : (
                <>
                    <div className="hidden md:block bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <TaskTable tasks={filteredTasks} onSort={handleSort} sortConfig={sortConfig} />
                    </div>
                    <div className="block md:hidden">
                        <TaskCards tasks={filteredTasks} />
                    </div>
                </>
            )}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New Task"
            >
                {contacts.length > 0 ? (
                    <AddTaskForm onAdd={handleAddTask} onCancel={() => setIsAddModalOpen(false)} contacts={contacts} />
                ) : (
                    <p>Loading contacts...</p>
                )}
            </Modal>
        </div>
    );
};