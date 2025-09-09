import React, { useState, useEffect } from 'react';
import * as icons from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import type { User } from '../types';
import * as api from '../services/apiService';

const AddUserForm: React.FC<{ onAdd: (user: Omit<User, 'avatarUrl'>) => void, onCancel: () => void }> = ({ onAdd, onCancel }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<User['role']>('member');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd({ name, email, role });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="name" label="Full Name" type="text" value={name} onChange={e => setName(e.target.value)} required />
            <Input id="email" label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <Select id="role" label="Role" value={role} onChange={e => setRole(e.target.value as User['role'])} required>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
            </Select>
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Add User</Button>
            </div>
        </form>
    );
};

export const Admin: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const usersData = await api.fetchUsers();
                setUsers(usersData);
            } catch (err) {
                setError("Failed to fetch users.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    const handleAddUser = async (newUserData: Omit<User, 'avatarUrl'>) => {
        try {
            const updatedUsers = await api.addUser(newUserData);
            setUsers(updatedUsers);
            setIsAddModalOpen(false);
        } catch (error) {
            console.error("Failed to add user", error);
            // Optionally, show an error to the user in the modal
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Management</h1>
                <Button onClick={() => setIsAddModalOpen(true)}><icons.Plus className="h-4 w-4 mr-2" /> Add User</Button>
            </div>
            
            <div className="bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center p-8"><icons.Loader2 className="h-8 w-8 animate-spin text-gray-500" /></div>
                ) : error ? (
                    <div className="text-red-500 text-center p-8">{error}</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-black divide-y divide-gray-200 dark:divide-gray-700">
                                {users.map(user => (
                                    <tr key={user.email}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <img className="h-10 w-10 rounded-full" src={user.avatarUrl || `https://i.pravatar.cc/150?u=${user.email}`} alt={user.name} />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-gray-800 text-white dark:bg-gray-200 dark:text-black' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Button variant="ghost" size="sm">Edit</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New User"
            >
                <AddUserForm onAdd={handleAddUser} onCancel={() => setIsAddModalOpen(false)} />
            </Modal>
        </div>
    );
};