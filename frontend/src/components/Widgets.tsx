'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function Widgets() {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const router = useRouter();

    useEffect(() => {
        fetchSuggestions();
    }, []);

    const fetchSuggestions = async () => {
        try {
            const res = await api.get('/users/suggestions');
            setSuggestions(res.data);
        } catch (err) {
            console.error('Failed to fetch suggestions');
        }
    };

    const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    return (
        <div className="flex flex-col gap-4 w-80 p-4 sticky top-0 h-screen">
            <div className="bg-gray-100 p-3 rounded-full flex items-center px-4">
                <span className="mr-2">🔍</span>
                <input 
                    type="text" 
                    placeholder="Search Motivus" 
                    className="bg-transparent outline-none text-sm w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearch}
                />
            </div>
            
            <div className="bg-gray-100 rounded-2xl p-4">
                <h2 className="font-bold text-xl mb-4 text-black">What's happening</h2>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="cursor-pointer hover:bg-gray-200 p-2 rounded transition-colors">
                            <p className="text-xs text-gray-600">Trending in Indonesia</p>
                            <p className="font-bold text-black">#MotivusDaily {i}</p>
                            <p className="text-xs text-gray-600">1,234 posts</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-gray-100 rounded-2xl p-4">
                <h2 className="font-bold text-xl mb-4 text-black">Who to follow</h2>
                <div className="space-y-4">
                    {suggestions.length === 0 ? (
                        <p className="text-sm text-gray-500">No suggestions right now.</p>
                    ) : (
                        suggestions.map((user) => (
                            <div key={user.id} className="flex items-center justify-between">
                                <Link href={`/users/${user.id}`} className="flex items-center group">
                                    <div className="w-10 h-10 bg-gray-300 rounded-full mr-2 flex items-center justify-center text-white font-bold group-hover:bg-gray-400 transition-colors">
                                        {user.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-black group-hover:underline">{user.name}</p>
                                        <p className="text-xs text-gray-600">@{user.email.split('@')[0]}</p>
                                    </div>
                                </Link>
                                <Link href={`/users/${user.id}`} className="bg-black text-white text-xs px-4 py-1 rounded-full font-bold hover:bg-gray-800">
                                    View
                                </Link>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
