'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewEntryPage() {
  const router = useRouter();

  const [cityInput, setCityInput] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [temperature, setTemperature] = useState<string>('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');

  const [weatherLoading, setWeatherLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleFetchWeather() {
    if (!cityInput.trim()) {
      setError('Введите название города');
      return;
    }

    setError('');
    setWeatherLoading(true);

    const res = await fetch(`/api/weather?city=${encodeURIComponent(cityInput.trim())}`);
    const data = await res.json();

if (res.ok) {
  const todayStr = new Date().toLocaleDateString('sv-SE');
  const todayWeather =
    data.days?.find((d: { date: string }) => d.date === todayStr) ||
    data.days?.[7] ||
    data.days?.[0];

  setCity(data.city);
  setCountry(data.country || 'RU');
  if (todayWeather) {
    setTemperature(String(todayWeather.tempMax));
    setDescription(todayWeather.description);
  }
} else {
  setError(data.error || 'Не удалось получить погоду');
}


    setWeatherLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!city || temperature === '' || !description || !note.trim()) {
      setError('Сначала получите погоду для города и напишите заметку');
      return;
    }

    setSaving(true);

    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city,
        country,
        temperature: Number(temperature),
        description,
        note,
      }),
    });

    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || 'Ошибка при сохранении');
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Новая запись о погоде</h1>
        <Link href="/" className="text-sm text-slate-500 hover:underline">
          ← Назад
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="mb-6 pb-6 border-b">
        <label className="block text-sm font-medium mb-1">1. Выберите город</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Например: Новосибирск"
            className="flex-1 border rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleFetchWeather}
            disabled={weatherLoading}
            className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-900 transition disabled:opacity-50 cursor-pointer"
          >
            {weatherLoading ? 'Поиск...' : 'Узнать погоду'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Город</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Не выбран"
              className="w-full border bg-white rounded px-2.5 py-1.5 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Температура (°C)</label>
            <input
              type="number"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="0"
              className="w-full border bg-white rounded px-2.5 py-1.5 text-sm"
              required
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-slate-500 mb-1">Погодные условия</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Например: ясно, без осадков"
              className="w-full border bg-white rounded px-2.5 py-1.5 text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">2. Ваша заметка</label>
          <textarea
            rows={4}
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Опишите погоду, ветер, ощущения или планы на день..."
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Сохранение...' : 'Сохранить в дневник'}
        </button>
      </form>
    </div>
  );
}
