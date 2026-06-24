'use client';
 
 import Link from 'next/link';
 import { useEffect, useState } from 'react';
 import api from '@/lib/api';
 
 export default function Sidebar() {
     const [user, setUser] = useState<any>(null);
 
     useEffect(() => {
         api.get('/user').then(res => setUser(res.data)).catch(() => {});
     }, []);
 
     const menuItems = [
         { label: 'Home', href: '/', icon: '🏠' },
         { label: 'Explore', href: '/explore', icon: '🔍' },
         { label: 'Notifications', href: '/notifications', icon: '🔔' },
         { label: 'Messages', href: '/messages', icon: '✉️' },
         { label: 'Profile', href: user ? `/users/${user.id}` : '/login', icon: '👤' },
         { label: 'More', href: '/more', icon: '⋯' },
     ];
 
     return (
         <div className="flex flex-col h-screen sticky top-0 p-4 border-r w-64">
             <div className="text-2xl font-bold mb-8 px-4 text-blue-500">Motivus</div>
             <nav className="space-y-2">
                 {menuItems.map((item) => (
                     <Link 
                         key={item.label} 
                         href={item.href} 
                         className="flex items-center p-3 text-lg rounded-full hover:bg-gray-200 transition-colors w-fit pr-6"
                     >
                         <span className="mr-4 text-xl">{item.icon}</span>
                         <span className="text-black font-medium">{item.label}</span>
                     </Link>
                 ))}
             </nav>
             <button className="mt-6 bg-blue-500 text-white p-3 rounded-full font-bold text-lg hover:bg-blue-600 w-full">
                 Post
             </button>
         </div>
     );
 }

