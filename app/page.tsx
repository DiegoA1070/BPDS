'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/CartContext';

export default function HomePage() {
  const { user } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/pos');
    } else {
      router.push('/login');
    }
  }, [user, router]);

  return <div className="text-center py-20 text-slate-500">Cargando sistema...</div>;
}