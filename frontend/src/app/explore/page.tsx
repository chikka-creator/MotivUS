'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Widgets from '@/components/Widgets';

import TweetCard, { Tweet } from '@/components/TweetCard';

export default function ExplorePage() {
    const [tweets, setTweets] = useState<Tweet[]>([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchExplore();
        }, 300);
        return () => clearTimeout(debounce);
    }, [query]);

    const fetchExplore = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/explore?q=${query}`);
            setTweets(response.data.data);
        } catch (err) {
            console.error('Failed to fetch explore');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            <Sidebar />
            <main className="flex-1 border-r max-w-2xl border-gray-100">
                <div className="sticky top-0 bg-white/80 backdrop-blur-md p-4 border-b z-10">
                    <h1 className="text-xl font-bold text-black">Explore</h1>
                    <input 
                        type="text" 
                        placeholder="Search Motivus..." 
                        className="mt-2 w-full p-2 border rounded-full text-sm outline-none"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="divide-y divide-gray-100">
                    {loading ? (
                        <div className="p-10 text-center">Loading...</div>
                    ) : tweets.length === 0 ? (
                        <div className="p-10 text-center">No results found</div>
                    ) : (
                        tweets.map(tweet => (
                            <TweetCard key={tweet.id} tweet={tweet} onInteract={fetchExplore} />
                        ))
                    )}
                </div>
            </main>
            <Widgets />
        </div>
    );
}
