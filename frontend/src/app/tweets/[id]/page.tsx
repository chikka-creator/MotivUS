'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Widgets from '@/components/Widgets';
import TweetCard, { Tweet } from '@/components/TweetCard';
import { useParams, useRouter } from 'next/navigation';

export default function TweetDetailPage() {
    const params = useParams();
    const router = useRouter();
    const tweetId = params.id;
    
    const [tweet, setTweet] = useState<Tweet | null>(null);
    const [replies, setReplies] = useState<Tweet[]>([]);
    const [content, setContent] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTweet();
    }, [tweetId]);

    const fetchTweet = async () => {
        try {
            const response = await api.get(`/tweets/${tweetId}`);
            setTweet(response.data.tweet);
            setReplies(response.data.replies);
        } catch (err) {
            console.error('Failed to fetch tweet details');
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('content', content);
            formData.append('reply_to_id', String(tweetId));
            files.forEach(file => formData.append('media[]', file));

            await api.post('/tweets', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setContent('');
            setFiles([]);
            fetchTweet();
        } catch (err) {
            alert('Failed to post reply');
        }
    };

    if (loading) return <div className="flex min-h-screen bg-white"><Sidebar /><main className="flex-1 p-10 text-center border-r max-w-2xl border-gray-100">Loading...</main><Widgets /></div>;
    if (!tweet) return <div className="flex min-h-screen bg-white"><Sidebar /><main className="flex-1 p-10 text-center border-r max-w-2xl border-gray-100">Tweet not found</main><Widgets /></div>;

    return (
        <div className="flex min-h-screen bg-white">
            <Sidebar />
            
            <main className="flex-1 border-r max-w-2xl border-gray-100">
                <div className="sticky top-0 bg-white/80 backdrop-blur-md p-4 border-b z-10 flex items-center gap-4">
                    <button onClick={() => router.back()} className="font-bold text-xl hover:bg-gray-100 p-2 rounded-full w-10 h-10 flex items-center justify-center">←</button>
                    <h1 className="text-xl font-bold text-black">Post</h1>
                </div>

                {/* Original Tweet */}
                <div className="border-b-4 border-gray-100">
                    <TweetCard tweet={tweet} onInteract={fetchTweet} />
                </div>

                {/* Reply Form */}
                <form onSubmit={handleReply} className="p-4 border-b flex gap-4">
                    <div className="w-12 h-12 bg-gray-300 rounded-full shrink-0"></div>
                    <div className="flex-1">
                        <textarea 
                            className="w-full p-2 text-xl outline-none resize-none" 
                            placeholder="Post your reply" 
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
                                Reply
                            </button>
                        </div>
                    </div>
                </form>

                {/* Replies */}
                <div className="divide-y divide-gray-100">
                    {replies.map(reply => (
                        <TweetCard key={reply.id} tweet={reply} onInteract={fetchTweet} />
                    ))}
                </div>
            </main>

            <Widgets />
        </div>
    );
}
