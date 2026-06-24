'use client';

import { useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export interface Tweet {
    id: number;
    content: string | null;
    created_at: string;
    is_liked_by_user: boolean;
    is_retweeted_by_user: boolean;
    likes_count: number;
    replies_count: number;
    retweets_count: number;
    user: {
        id: number;
        name: string;
        email: string;
    };
    media: {
        file_path: string;
        media_type: string;
    }[];
    original_tweet?: {
        id: number;
        user: { name: string; email: string };
    } | null;
}

export default function TweetCard({ tweet: initialTweet, onInteract }: { tweet: Tweet, onInteract?: () => void }) {
    const [tweet, setTweet] = useState(initialTweet);
    const [loading, setLoading] = useState(false);

    const toggleLike = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (loading) return;
        setLoading(true);
        try {
            const res = await api.post(`/tweets/${tweet.id}/like`);
            setTweet(prev => ({
                ...prev,
                is_liked_by_user: res.data.liked,
                likes_count: prev.likes_count + (res.data.liked ? 1 : -1)
            }));
        } catch (err) {
            console.error('Failed to toggle like');
        } finally {
            setLoading(false);
        }
    };

    const toggleRetweet = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (loading) return;
        setLoading(true);
        try {
            const res = await api.post(`/tweets/${tweet.id}/retweet`);
            setTweet(prev => ({
                ...prev,
                is_retweeted_by_user: res.data.retweeted,
                retweets_count: prev.retweets_count + (res.data.retweeted ? 1 : -1)
            }));
            if (onInteract) onInteract();
        } catch (err) {
            console.error('Failed to toggle retweet');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex gap-3 border-b border-gray-100 last:border-b-0">
            <div className="w-12 h-12 bg-gray-300 rounded-full shrink-0 overflow-hidden flex items-center justify-center text-white font-bold text-xl">
                {tweet.user.name[0]}
            </div>
            <div className="flex-1">
                {tweet.original_tweet && (
                    <div className="text-gray-500 text-xs font-bold flex items-center gap-1 mb-1">
                        🔁 Retweeted from {tweet.original_tweet.user.name}
                    </div>
                )}
                <div className="flex items-center gap-1 mb-1">
                    <Link href={`/users/${tweet.user.id}`} className="font-bold hover:underline text-black">
                        {tweet.user.name}
                    </Link>
                    <span className="text-gray-600 text-sm">@{tweet.user.email.split('@')[0]} · {new Date(tweet.created_at).toLocaleDateString()}</span>
                </div>
                {tweet.content && (
                    <p className="text-gray-900 mb-3 leading-relaxed whitespace-pre-wrap">{tweet.content}</p>
                )}
                
                {tweet.media && tweet.media.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-3">
                        {tweet.media.map((m, idx) => {
                            const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
                            return m.media_type === 'image' ? (
                                <img key={idx} src={`${baseUrl}/storage/${m.file_path}`} className="rounded-2xl w-full h-auto max-h-80 object-cover" alt="Tweet media" />
                            ) : (
                                <video key={idx} src={`${baseUrl}/storage/${m.file_path}`} controls className="rounded-2xl w-full h-auto max-h-80 object-cover" />
                            )
                        })}
                    </div>
                )}
                
                <div className="flex justify-between max-w-md text-gray-700">
                    <Link href={`/tweets/${tweet.id}`} className="flex items-center gap-2 hover:text-blue-500 transition-colors group">
                        <span className="p-2 group-hover:bg-blue-50 rounded-full">💬</span>
                        <span className="text-xs font-medium">{tweet.replies_count}</span>
                    </Link>
                    <button onClick={toggleRetweet} className={`flex items-center gap-2 transition-colors group ${tweet.is_retweeted_by_user ? 'text-green-500' : 'hover:text-green-500'}`}>
                        <span className={`p-2 rounded-full ${tweet.is_retweeted_by_user ? 'bg-green-50' : 'group-hover:bg-green-50'}`}>🔁</span>
                        <span className="text-xs font-medium">{tweet.retweets_count}</span>
                    </button>
                    <button onClick={toggleLike} className={`flex items-center gap-2 transition-colors group ${tweet.is_liked_by_user ? 'text-red-500' : 'hover:text-red-500'}`}>
                        <span className={`p-2 rounded-full ${tweet.is_liked_by_user ? 'bg-red-50' : 'group-hover:bg-red-50'}`}>❤️</span>
                        <span className="text-xs font-medium">{tweet.likes_count}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
