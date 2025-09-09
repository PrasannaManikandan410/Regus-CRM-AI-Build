import React, { useState, useRef, useEffect } from 'react';
import * as icons from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { startChatSession } from '../services/geminiService';
import type { Chat } from '@google/genai';
import type { ChatMessage } from '../types';

export const AI_Assistant: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && !chat) {
            const newChat = startChatSession();
            setChat(newChat);
            setMessages([{ role: 'model', text: "Hello! How can I help you with the Regus CRM today?" }]);
        }
    }, [isOpen, chat]);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chat || isLoading) return;

        const newUserMessage: ChatMessage = { role: 'user', text: userInput };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const stream = await chat.sendMessageStream({ message: userInput });
            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', text: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message to AI:", error);
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-gray-800 dark:bg-gray-200 text-white dark:text-black rounded-full p-4 shadow-lg hover:bg-gray-950 dark:hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-offset-black transition-transform transform hover:scale-110"
                aria-label="Open AI Assistant"
                title="AI Assistant"
            >
                <icons.Sparkles className="h-6 w-6" />
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="AI Assistant">
                <div className="flex flex-col h-[60vh]">
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-100 dark:bg-gray-900 rounded-md">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-gray-800 text-white dark:bg-gray-200 dark:text-black' : 'bg-white text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}{msg.role === 'model' && isLoading && index === messages.length - 1 && <span className="inline-block w-2 h-4 bg-gray-500 ml-1 animate-pulse"></span>}</p>
                                </div>
                            </div>
                        ))}
                         <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={handleSendMessage} className="mt-4 flex items-center space-x-2">
                        <input
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Ask about contacts, deals, tasks..."
                            className="flex-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                            disabled={isLoading}
                        />
                        <Button type="submit" disabled={isLoading || !userInput.trim()}>
                            {isLoading ? <icons.Loader2 className="h-4 w-4 animate-spin" /> : <icons.Send className="h-4 w-4" />}
                        </Button>
                    </form>
                </div>
            </Modal>
        </>
    );
};
