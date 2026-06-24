'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Widgets from '@/components/Widgets';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import TweetCard, { Tweet } from '@/components/TweetCard';

export default function Home() {
    const [tweets, setTweets] = useState<Tweet[]>([]);
    const [content, setContent] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchTweets();
    }, []);

    const fetchTweets = async () => {
        try {
            const response = await api.get('/tweets');
            setTweets(response.data.data);
        } catch (err) {
            console.error('Failed to fetch tweets');
        } finally {
            setLoading(false);
        }
    };

    const handlePost = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('content', content);
            files.forEach(file => formData.append('media[]', file));

            await api.post('/tweets', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setContent('');
            setFiles([]);
            fetchTweets();
        } catch (err) {
            alert('Failed to post tweet');
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            <Sidebar />
            
            <main className="flex-1 border-r max-w-2xl border-gray-100">
                <div className="sticky top-0 bg-white/80 backdrop-blur-md p-4 border-b z-10">
                    <h1 className="text-xl font-bold text-black">Home</h1>
                </div>

                <form onSubmit={handlePost} className="p-4 border-b flex gap-4">
                    <div className="w-12 h-12 bg-gray-300 rounded-full shrink-0"></div>
                    <div className="flex-1">
                        <textarea 
                            className="w-full p-2 text-xl outline-none resize-none" 
                            placeholder="What's happening?" 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        />
                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                            <div className="flex gap-4 text-blue-500">
                                <label className="cursor-pointer hover:bg-blue-50 p-2 rounded-full transition-colors">
                                    <span className="text-lg">🖼️</span>
                                    <input 
                                        type="file" 
                                        multiple 
                                        accept="image/*,video/*"
                                        onChange={(e) => setFiles(Array.from(e.target.files || []))}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                            <button 
                                type="submit" 
                                className="bg-blue-500 text-white px-4 py-2 rounded-full font-bold hover:bg-blue-600 disabled:opacity-50"
                                disabled={!content.trim() && files.length === 0}
                            >
                                Post
                            </button>
                        </div>
                    </div>
                </form>

                <div className="divide-y divide-gray-100">
                    {loading ? (
                        <div className="p-10 text-center">Loading tweets...</div>
                    ) : tweets.length === 0 ? (
                        <div className="p-10 text-center">No tweets yet. Be the first!</div>
                    ) : (
                        tweets.map(tweet => (
                            <TweetCard key={tweet.id} tweet={tweet} onInteract={fetchTweets} />
                        ))
                    )}
                </div>
            </main>

            <Widgets />
        </div>
    );
}
