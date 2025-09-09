import React, { useMemo, useState, useEffect } from 'react';
import type { Deal, Contact } from '../types';
import * as icons from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import * as api from '../services/apiService';

const DealCard: React.FC<{ deal: Deal }> = ({ deal }) => (
    <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800 mb-4">
        <div className="flex justify-between items-start">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">{deal.title}</h3>
            <button className="text-gray-400 hover:text-gray-600">
                <icons.MoreHorizontal size={16} />
            </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{deal.company}</p>
        <div className="flex justify-between items-end mt-3">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                ${deal.value.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{deal.contactName.split(' ')[0][0]}. {deal.contactName.split(' ')[1]}</p>
        </div>
    </div>
);

const DealColumn: React.FC<{ title: Deal['stage'], deals: Deal[] }> = ({ title, deals }) => (
    <div className="flex-1 min-w-[280px] bg-gray-100 dark:bg-gray-900 rounded-lg p-3">
        <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-700 dark:text-gray-300">{title}</h2>
            <span className="text-sm text-gray-500">{deals.length}</span>
        </div>
        <div>
            {deals.map(deal => <DealCard key={deal.id} deal={deal} />)}
        </div>
    </div>
);

const AddDealForm: React.FC<{ 
    onAdd: (deal: Omit<Deal, 'id' | 'company' | 'closeDate' | 'contactName'> & { contactId: number }) => void, 
    onCancel: () => void,
    contacts: Contact[] 
}> = ({ onAdd, onCancel, contacts }) => {
    const [title, setTitle] = useState('');
    const [value, setValue] = useState('');
    const [stage, setStage] = useState<Deal['stage']>('New');
    const [contactId, setContactId] = useState<string>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!contactId) {
            alert("Please select a contact.");
            return;
        }
        onAdd({ title, value: Number(value), stage, contactId: Number(contactId) });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="title" label="Deal Title" type="text" value={title} onChange={e => setTitle(e.target.value)} required />
            <Input id="value" label="Value ($)" type="number" value={value} onChange={e => setValue(e.target.value)} required />
            <Select id="stage" label="Stage" value={stage} onChange={e => setStage(e.target.value as Deal['stage'])} required>
                <option value="New">New</option>
                <option value="Qualification">Qualification</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Closed Won">Closed Won</option>
                <option value="Closed Lost">Closed Lost</option>
            </Select>
            <Select id="contact" label="Contact" value={contactId} onChange={e => setContactId(e.target.value)} required>
                <option value="" disabled>Select a contact</option>
                {contacts.map(contact => <option key={contact.id} value={contact.id}>{contact.name}</option>)}
            </Select>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Add Deal</Button>
            </div>
        </form>
    );
};

export const Deals: React.FC = () => {
    const [deals, setDeals] = useState<Deal[]>([]);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [dealsData, contactsData] = await Promise.all([
                    api.fetchDeals(),
                    api.fetchContacts()
                ]);
                setDeals(dealsData);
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

    const dealsByStage = useMemo(() => {
        const stages: Deal['stage'][] = ['New', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
        const grouped: { [key in Deal['stage']]?: Deal[] } = {};
        
        for (const stage of stages) {
            grouped[stage] = deals.filter(deal => deal.stage === stage);
        }
        return grouped;

    }, [deals]);

    const handleAddDeal = async (newDealData: Omit<Deal, 'id' | 'company' | 'closeDate' | 'contactName'> & { contactId: number }) => {
        try {
            const contact = contacts.find(c => c.id === newDealData.contactId);
            if (!contact) throw new Error("Contact not found");

            const dealToAdd = { ...newDealData, contactName: contact.name, company: contact.company };
            const updatedDeals = await api.addDeal(dealToAdd);
            setDeals(updatedDeals);
            setIsAddModalOpen(false);
        } catch (error) {
            console.error("Failed to add deal", error);
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deals Pipeline</h1>
                <Button onClick={() => setIsAddModalOpen(true)}><icons.Plus className="h-4 w-4 mr-2" /> Add Deal</Button>
            </div>
            <div className="flex-1 overflow-x-auto">
                 {loading ? (
                    <div className="flex justify-center items-center h-full"><icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" /></div>
                ) : error ? (
                    <div className="text-red-500 text-center">{error}</div>
                ) : (
                    <div className="flex space-x-4 h-full pb-4">
                        {Object.entries(dealsByStage).map(([stage, dealsInStage]) => (
                            <DealColumn key={stage} title={stage as Deal['stage']} deals={dealsInStage || []} />
                        ))}
                    </div>
                )}
            </div>
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New Deal"
            >
                {contacts.length > 0 ? (
                    <AddDealForm onAdd={handleAddDeal} onCancel={() => setIsAddModalOpen(false)} contacts={contacts} />
                ) : (
                    <p>Loading contacts...</p>
                )}
            </Modal>
        </div>
    );
};