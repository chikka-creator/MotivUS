'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Widgets from '@/components/Widgets';

export default function MessagesPage() {
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const response = await api.get('/messages');
            setMessages(response.data.data);
        } catch (err) {
            console.error('Failed to fetch messages');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            <Sidebar />
            <main className="flex-1 border-r max-w-2xl border-gray-100">
                <div className="sticky top-0 bg-white/80 backdrop-blur-md p-4 border-b z-10">
                    <h1 className="text-xl font-bold text-black">Messages</h1>
                </div>
                <div className="divide-y">
                    {loading ? (
                        <div className="p-10 text-center">Loading...</div>
                    ) : messages.length === 0 ? (
                        <div className="p-10 text-center">No messages yet</div>
                    ) : (
                        messages.map(m => (
                            <div key={m.id} className="p-4 hover:bg-gray-50 cursor-pointer flex gap-3">
                                <div className="w-12 h-12 bg-gray-300 rounded-full shrink-0"></div>
                                <div className="flex-1">
                                    <p className="text-gray-900">{m.message}</p>
                                    <span className="text-gray-500 text-xs">{new Date(m.created_at).toLocaleString()}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
            <Widgets />
        </div>
    );
}
