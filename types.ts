import React from 'react';

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'lead' | 'customer' | 'prospect';
  lastContacted: string;
  avatarUrl?: string;
}

export interface KpiData {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
}

export interface Activity {
    id: number;
    type: 'call' | 'email' | 'meeting';
    contactName: string;
    summary: string;
    date: string;
}

export interface Deal {
  id: number;
  title: string;
  contactName: string;
  company: string;
  value: number;
  stage: 'New' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  closeDate: string;
}

export interface Task {
  id: number;
  title: string;
  contactName: string;
  dueDate: string;
  status: 'To Do' | 'In Progress' | 'Done';
}

export interface User {
  name: string;
  email: string;
  role: 'admin' | 'member';
  avatarUrl?: string;
}

export type Page = 'dashboard' | 'contacts' | 'deals' | 'tasks' | 'reports' | 'admin';
export type AuthPage = 'login' | 'register' | 'forgot-password';


export interface NavItemType {
    id: Page;
    label: string;
    icon: React.ElementType;
    adminOnly?: boolean;
}

export interface SalesData {
  name: string;
  sales: number;
  goal: number;
  trend: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface DashboardPreferences {
  visibleKpis: string[];
  visibleReports: string[];
}