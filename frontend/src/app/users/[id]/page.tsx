'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useParams } from 'next/navigation';

import TweetCard, { Tweet } from '@/components/TweetCard';

interface UserProfile {
    user: {
        id: number;
        name: string;
        email: string;
    };
    tweets: {
        data: Tweet[];
    };
    followers_count: number;
    following_count: number;
    is_following: boolean;
}

export default function UserProfilePage() {
    const params = useParams();
    const userId = params.id;
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, [userId]);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/users/${userId}`);
            setProfile(response.data);
        } catch (err) {
            console.error('Failed to fetch profile');
        } finally {
            setLoading(false);
        }
    };

    const toggleFollow = async () => {
        try {
            const endpoint = profile?.is_following ? '/unfollow' : '/follow';
            await api.post(`/users/${userId}${endpoint}`);
            fetchProfile();
        } catch (err) {
            alert('Failed to follow/unfollow');
        }
    };

    if (loading) return <p className="text-center mt-10">Loading profile...</p>;
    if (!profile) return <p className="text-center mt-10">User not found</p>;

    return (
        <div className="max-w-2xl mx-auto p-4">
            <div className="flex items-center justify-between mb-8 p-6 border rounded-lg bg-white shadow-sm">
                <div className="flex items-center">
                    <div className="w-20 h-20 bg-gray-300 rounded-full mr-4"></div>
                    <div>
                        <h1 className="text-2xl font-bold">{profile.user.name}</h1>
                        <p className="text-gray-500">{profile.user.email}</p>
                        <p className="text-sm">
                            <span className="font-bold">{profile.following_count} Following</span> • 
                            <span className="font-bold ml-2">{profile.followers_count} Followers</span>
                        </p>
                    </div>
                </div>
                <button 
                    onClick={toggleFollow}
                    className={`px-4 py-2 rounded-full font-bold ${profile.is_following ? 'border border-gray-300' : 'bg-black text-white'}`}
                >
                    {profile.is_following ? 'Unfollow' : 'Follow'}
                </button>
            </div>

            <div className="mb-8 p-6 border rounded-lg bg-white shadow-sm">
                <h2 className="text-lg font-bold mb-2">Send Message</h2>
                <form onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const message = (form.elements.namedItem('message') as HTMLInputElement).value;
                    try {
                        await api.post('/messages', { receiver_id: userId, message });
                        alert('Message sent!');
                        form.reset();
                    } catch (err) {
                        alert('Failed to send message');
                    }
                }} className="flex gap-2">
                    <input name="message" type="text" placeholder="Type a message..." required className="flex-1 border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-600">Send</button>
                </form>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-bold mb-4">Tweets</h2>
                <div className="divide-y divide-gray-100 border rounded-lg bg-white shadow-sm overflow-hidden">
                    {profile.tweets.data.length === 0 ? (
                        <p className="p-4">No tweets from this user</p>
                    ) : (
                        profile.tweets.data.map((tweet) => (
                            <TweetCard key={tweet.id} tweet={tweet} onInteract={fetchProfile} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
