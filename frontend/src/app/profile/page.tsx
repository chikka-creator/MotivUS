'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function ProfilePage() {
    const router = useRouter();

    useEffect(() => {
        api.get('/user')
            .then(res => {
                router.push(`/users/${res.data.id}`);
            })
            .catch(() => {
                router.push('/login');
            });
    }, [router]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p>Redirecting to profile...</p>
        </div>
    );
}
