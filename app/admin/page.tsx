'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface City {
  id: number;
  name: string;
}

interface EntryItem {
  id: number;
  note: string;
  temperature: number;
  description: string;
  location: { city: string };
  user: { login: string } | null;
}

export default function AdminPage() {
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [newCity, setNewCity] = useState('');
  const [stats, setStats] = useState({ usersCount: 0, entriesCount: 0 });
  const [entries, setEntries] = useState<EntryItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    const authRes = await fetch('/api/auth');
    const authData = await authRes.json();

    if (!authData.user || authData.user.role !== 'admin') {
      router.push('/login');
      return;
    }

    const res = await fetch('/api/admin');
    if (res.ok) {
      const data = await res.json();
      setCities(data.cities);
      setStats({ usersCount: data.usersCount, entriesCount: data.entriesCount });
      setEntries(data.allEntries);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddCity(e: React.FormEvent) {
    e.preventDefault();
    if (!newCity.trim()) return;

    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCity }),
    });

    if (res.ok) {
      setNewCity('');
      loadData();
    } else {
      const err = await res.json();
      alert(err.error);
    }
  }

  async function handleDeleteCity(id: number) {
    await fetch(`/api/admin?id=${id}`, { method: 'DELETE' });
    loadData();
  }

  async function handleDeleteEntry(id: number) {
    await fetch(`/api/entries/${id}`, { method: 'DELETE' });
    loadData();
  }

  if (loading) return <p className="text-slate-500">Загрузка панели администратора...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Панель администратора</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500">Пользователей</p>
          <p className="text-2xl font-bold text-blue-600">{stats.usersCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500">Сохранённых дат</p>
          <p className="text-2xl font-bold text-blue-600">{stats.entriesCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <p className="text-xs text-slate-500">Городов в быстром меню</p>
          <p className="text-2xl font-bold text-blue-600">{cities.length}</p>
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl border shadow-sm">
        <h2 className="font-bold text-lg mb-3">Города в быстром меню на главной</h2>
        <form onSubmit={handleAddCity} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            placeholder="Добавить город РФ (например: Омск)"
            className="border rounded-lg px-3 py-2 text-sm flex-1 max-w-xs"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 cursor-pointer"
          >
            Добавить
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full text-sm"
            >
              {c.name}
              <button
                onClick={() => handleDeleteCity(c.id)}
                className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
                title="Удалить город"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border shadow-sm">
        <h2 className="font-bold text-lg mb-3">Все заметки пользователей ({entries.length})</h2>
        <div className="space-y-2">
          {entries.map((item) => (
            <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg text-sm">
              <div>
                <span className="font-bold">{item.location.city}</span> ({item.temperature}°C) —{' '}
                <span className="text-slate-600">{item.note}</span>
                <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  Автор: {item.user?.login || 'неизвестен'}
                </span>
              </div>
              <button
                onClick={() => handleDeleteEntry(item.id)}
                className="text-xs text-red-500 hover:underline cursor-pointer"
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
