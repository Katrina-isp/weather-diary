'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface UserInfo {
  id: number;
  login: string;
  role: string;
}

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => setUser(data.user || null));
  }, []);

    async function handleLogout() {
    await fetch('/api/auth', { method: 'DELETE' });
    setUser(null);
    window.location.href = '/';
  }


  return (
    <header className="bg-blue-600 text-white shadow">
      <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold tracking-tight">
          📅 Погодный календарь
        </Link>

        <nav className="flex items-center gap-3 text-sm font-medium">
          <Link href="/" className="hover:underline">
            Календарь
          </Link>

          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="bg-amber-400 text-slate-900 px-3 py-1.5 rounded-lg font-semibold hover:bg-amber-300 transition"
                >
                    Админ-панель
                </Link>
              )}

              <span className="text-blue-100 text-xs bg-blue-700 px-2.5 py-1 rounded-md">
                {user.login}
              </span>

              <button
                onClick={handleLogout}
                className="text-blue-100 hover:text-white cursor-pointer"
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="bg-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-800 transition"
              >
                Войти
              </Link>
              <Link
                href="/register"
                className="bg-white text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
              >
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
