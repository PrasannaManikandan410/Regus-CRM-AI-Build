import React, { useState, useMemo, useEffect } from 'react';
import type { Contact } from '../types';
import * as icons from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { generateContactSummary } from '../services/geminiService';
import * as api from '../services/apiService';

type SortKey = keyof Contact;
type SortOrder = 'asc' | 'desc';

const statusStyles = {
    customer: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    lead: 'border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300',
    prospect: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};


const ContactTable: React.FC<{ 
    contacts: Contact[]; 
    onSort: (key: SortKey) => void;
    sortConfig: { key: SortKey; order: SortOrder } | null;
    onViewSummary: (contact: Contact) => void;
}> = ({ contacts, onSort, sortConfig, onViewSummary }) => {
    
    const SortableHeader: React.FC<{ sortKey: SortKey, children: React.ReactNode }> = ({ sortKey, children }) => {
        const isSorted = sortConfig?.key === sortKey;
        const Icon = isSorted ? (sortConfig?.order === 'asc' ? icons.ChevronUp : icons.ChevronDown) : null;
        return (
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                <div 
                    className="flex items-center cursor-pointer select-none"
                    onClick={() => onSort(sortKey)}
                >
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
                        <SortableHeader sortKey="name">Contact</SortableHeader>
                        <SortableHeader sortKey="company">Company</SortableHeader>
                        <SortableHeader sortKey="status">Status</SortableHeader>
                        <SortableHeader sortKey="lastContacted">Last Contacted</SortableHeader>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-black divide-y divide-gray-200 dark:divide-gray-700">
                    {contacts.map((contact) => (
                        <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10">
                                        <img className="h-10 w-10 rounded-full" src={contact.avatarUrl || `https://i.pravatar.cc/150?u=${contact.email}`} alt={contact.name} />
                                    </div>
                                    <div className="ml-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{contact.name}</div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{contact.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{contact.company}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[contact.status]}`}>
                                    {contact.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{contact.lastContacted}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                 <Button variant="ghost" size="sm" onClick={() => onViewSummary(contact)}>
                                    <icons.Sparkles className="h-4 w-4 mr-2" />
                                    AI Summary
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ContactCards: React.FC<{ contacts: Contact[], onViewSummary: (contact: Contact) => void }> = ({ contacts, onViewSummary }) => (
    <div className="grid grid-cols-1 gap-4">
        {contacts.map(contact => (
            <div key={contact.id} className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <img className="h-10 w-10 rounded-full" src={contact.avatarUrl || `https://i.pravatar.cc/150?u=${contact.email}`} alt={contact.name} />
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{contact.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{contact.company}</p>
                        </div>
                    </div>
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[contact.status]}`}>
                        {contact.status}
                    </span>
                </div>
                <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                    <p>{contact.email}</p>
                    <p>Last contacted: {contact.lastContacted}</p>
                </div>
                <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-2">
                    <Button variant="ghost" size="sm" className="w-full" onClick={() => onViewSummary(contact)}>
                        <icons.Sparkles className="h-4 w-4 mr-2" />
                        AI Summary
                    </Button>
                </div>
            </div>
        ))}
    </div>
);

const AddContactForm: React.FC<{ onAdd: (contact: Omit<Contact, 'id' | 'lastContacted' | 'avatarUrl'>) => void, onCancel: () => void }> = ({ onAdd, onCancel }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [status, setStatus] = useState<Contact['status']>('lead');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd({ name, email, phone, company, status });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="name" label="Full Name" type="text" value={name} onChange={e => setName(e.target.value)} required />
            <Input id="email" label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <Input id="phone" label="Phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} required />
            <Input id="company" label="Company" type="text" value={company} onChange={e => setCompany(e.target.value)} required />
            <Select id="status" label="Status" value={status} onChange={e => setStatus(e.target.value as Contact['status'])} required>
                <option value="lead">Lead</option>
                <option value="prospect">Prospect</option>
                <option value="customer">Customer</option>
            </Select>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Add Contact</Button>
            </div>
        </form>
    );
};


export const Contacts: React.FC = () => {
    const [allContacts, setAllContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; order: SortOrder } | null>({ key: 'name', order: 'asc' });
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [summary, setSummary] = useState('');
    const [isLoadingSummary, setIsLoadingSummary] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                setLoading(true);
                const contactsData = await api.fetchContacts();
                setAllContacts(contactsData);
            } catch (err) {
                setError("Failed to fetch contacts.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchContacts();
    }, []);

    const filteredContacts = useMemo(() => {
        let filtered = allContacts;

        if (statusFilter !== 'all') {
            filtered = filtered.filter(c => c.status === statusFilter);
        }

        if (searchTerm) {
            filtered = filtered.filter(c => 
                c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.company.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (sortConfig !== null) {
            const sorted = [...filtered];
            sorted.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.order === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.order === 'asc' ? 1 : -1;
                }
                return 0;
            });
            return sorted;
        }

        return filtered;
    }, [allContacts, searchTerm, statusFilter, sortConfig]);

    const handleSort = (key: SortKey) => {
        let order: SortOrder = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.order === 'asc') {
            order = 'desc';
        }
        setSortConfig({ key, order });
    };

    const handleViewSummary = async (contact: Contact) => {
        setSelectedContact(contact);
        setIsSummaryModalOpen(true);
        setIsLoadingSummary(true);
        setSummary('');
        setSummaryError('');
        try {
            const result = await generateContactSummary(contact);
            setSummary(result);
        } catch (error) {
            setSummaryError('Failed to generate summary.');
        } finally {
            setIsLoadingSummary(false);
        }
    };

    const handleAddContact = async (newContactData: Omit<Contact, 'id' | 'lastContacted' | 'avatarUrl'>) => {
        try {
            const updatedContacts = await api.addContact(newContactData);
            setAllContacts(updatedContacts);
            setIsAddModalOpen(false);
        } catch (error) {
            console.error("Failed to add contact", error);
            // Optionally, show an error to the user
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Contacts</h1>
                <div className="flex items-center space-x-2">
                    <Button variant="secondary"><icons.Upload className="h-4 w-4 mr-2" /> Import</Button>
                    <Button onClick={() => setIsAddModalOpen(true)}><icons.Plus className="h-4 w-4 mr-2" /> Add Contact</Button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                 <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                     <div className="relative w-full sm:w-auto sm:flex-grow">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <icons.Search className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                        <option value="all">All Statuses</option>
                        <option value="customer">Customer</option>
                        <option value="lead">Lead</option>
                        <option value="prospect">Prospect</option>
                    </select>
                 </div>
            </div>
            
            {loading ? (
                <div className="flex justify-center items-center p-8"><icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" /></div>
            ) : error ? (
                <div className="text-red-500 text-center">{error}</div>
            ) : (
                <>
                    <div className="hidden md:block bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <ContactTable contacts={filteredContacts} onSort={handleSort} sortConfig={sortConfig} onViewSummary={handleViewSummary} />
                    </div>
                    <div className="block md:hidden">
                        <ContactCards contacts={filteredContacts} onViewSummary={handleViewSummary} />
                    </div>
                </>
            )}


            <Modal
                isOpen={isSummaryModalOpen}
                onClose={() => setIsSummaryModalOpen(false)}
                title={`AI Summary for ${selectedContact?.name}`}
            >
                {isLoadingSummary ? (
                    <div className="flex flex-col items-center justify-center h-32">
                        <icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" />
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Generating summary...</p>
                    </div>
                ) : summaryError ? (
                    <div className="flex flex-col items-center justify-center h-32 text-red-500">
                        <icons.AlertTriangle className="h-8 w-8" />
                        <p className="mt-2 text-sm">{summaryError}</p>
                    </div>
                ) : (
                    <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{summary}</p>
                )}
            </Modal>
            
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New Contact"
            >
                <AddContactForm onAdd={handleAddContact} onCancel={() => setIsAddModalOpen(false)} />
            </Modal>
        </div>
    );
};