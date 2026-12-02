'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DayWeather {
  date: string;
  tempMax: number;
  tempMin: number;
  feelsLike: number;
  precipitation: number;
  windSpeed: number;
  description: string;
  icon: string;
}

interface SavedEntry {
  id: number;
  note: string;
  temperature: number;
  description: string;
  createdAt: string;
  location: { city: string };
}

export default function WeatherCalendarPage() {
  const [city, setCity] = useState('Новосибирск');
  const [searchInput, setSearchInput] = useState('');
  const [region, setRegion] = useState('');
  const [days, setDays] = useState<DayWeather[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [todayStr, setTodayStr] = useState('');

  const [featuredCities, setFeaturedCities] = useState<string[]>([]);
  const [user, setUser] = useState<{ login: string; role: string } | null>(null);
  const [savedEntries, setSavedEntries] = useState<SavedEntry[]>([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadWeather(targetCity: string) {
    setLoading(true);
    setError('');

    const res = await fetch('/api/weather?city=' + encodeURIComponent(targetCity));
    const data = await res.json();

    if (res.ok) {
      setCity(data.city);
      setRegion(data.region);
      setDays(data.days);
      setSelectedDay(data.days[7] || data.days[0]);
    } else {
      setError(data.error || 'Город не найден');
    }
    setLoading(false);
  }

  async function loadInitialData() {
    const [authRes, adminRes, entriesRes] = await Promise.all([
      fetch('/api/auth'),
      fetch('/api/admin'),
      fetch('/api/entries'),
    ]);

    if (authRes.ok) {
      const authData = await authRes.json();
      setUser(authData.user || null);
    }

    if (adminRes.ok) {
      const adminData = await adminRes.json();
      setFeaturedCities(adminData.cities.map((c: { name: string }) => c.name));
    }

    if (entriesRes.ok) {
      setSavedEntries(await entriesRes.json());
    }
  }
  useEffect(() => {
    setTodayStr(new Date().toLocaleDateString('sv-SE'));
    loadWeather('Новосибирск');
    loadInitialData();
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchInput.trim()) {
      loadWeather(searchInput.trim());
      setSearchInput('');
    }
  }

  async function handleSaveDay() {
    if (!selectedDay || saving) return;
    setSaving(true);
    setError('');

    const formattedDate = new Date(selectedDay.date + 'T12:00:00').toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
    });

    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city,
        country: 'RU',
        temperature: selectedDay.tempMax,
        description: selectedDay.description,
        note: note.trim() || `Погода на ${formattedDate}: днём ${selectedDay.tempMax}°C, ночью ${selectedDay.tempMin}°C`,
      }),
    });

    if (res.ok) {
      setNote('');
      const entriesRes = await fetch('/api/entries');
      if (entriesRes.ok) setSavedEntries(await entriesRes.json());
    } else {
      const errData = await res.json();
      setError(errData.error || 'Не удалось сохранить заметку');
    }
    setSaving(false);
  }

  async function handleDeleteSaved(id: number) {
    const res = await fetch('/api/entries/' + id, { method: 'DELETE' });
    if (res.ok) {
      setSavedEntries((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Погода в г. {city}</h1>
            {region && <p className="text-xs text-slate-500">{region}, Россия</p>}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Введите любой город РФ..."
              className="border rounded-xl px-3.5 py-2 min-h-[44px] text-sm w-full sm:w-60 bg-white text-slate-900 focus:outline-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 min-h-[44px] rounded-xl text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
            >
              Найти
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {featuredCities.map((item) => (
            <button
              key={item}
              onClick={() => loadWeather(item)}
              className={`px-3.5 py-2 min-h-[44px] rounded-full text-xs font-medium transition cursor-pointer ${
                city.toLowerCase() === item.toLowerCase()
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500">Загрузка календаря погоды...</div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <h2 className="font-bold text-lg">Календарь погоды (3 недели)</h2>
              <span className="text-xs text-slate-400">Нажмите на день для подробностей</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
              {days.map((day) => {
                const dateObj = new Date(day.date + 'T12:00:00');
                const isSelected = selectedDay?.date === day.date;
                const isToday = day.date === todayStr;

                return (
                  <button
                    key={day.date}
                    onClick={() => setSelectedDay(day)}
                    className={`p-2.5 min-h-[44px] rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                        : 'border-slate-200 hover:border-blue-300 bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full mb-1">
                      <span className="text-xs font-semibold text-slate-700">
                        {dateObj.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                      </span>
                      {isToday && <span className="w-2 h-2 rounded-full bg-blue-600" title="Сегодня" />}
                    </div>

                    <div className="text-2xl my-1 text-center">{day.icon}</div>

                    <div className="flex justify-between items-baseline text-xs mt-1">
                      <span className="font-bold text-slate-900">
                        {day.tempMax > 0 ? `+${day.tempMax}°` : `${day.tempMax}°`}
                      </span>
                      <span className="text-slate-400">
                        {day.tempMin > 0 ? `+${day.tempMin}°` : `${day.tempMin}°`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          {selectedDay && (
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 rounded-2xl shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-blue-100 text-xs uppercase tracking-wider font-semibold">
                    {new Date(selectedDay.date + 'T12:00:00').toLocaleDateString('ru-RU', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    })}
                  </p>
                  <h3 className="text-2xl font-bold mt-1">{city}</h3>
                </div>
                <span className="text-5xl">{selectedDay.icon}</span>
              </div>

              <div className="my-6 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold">
                  {selectedDay.tempMax > 0 ? `+${selectedDay.tempMax}°` : `${selectedDay.tempMax}°`}
                </span>
                <span className="text-blue-200 text-lg">
                  ночью {selectedDay.tempMin > 0 ? `+${selectedDay.tempMin}°` : `${selectedDay.tempMin}°`}
                </span>
              </div>

              <p className="text-lg font-medium mb-6 bg-white/10 px-3 py-1.5 rounded-lg inline-block">
                {selectedDay.description}
              </p>

              <div className="space-y-2.5 text-sm border-t border-white/20 pt-4">
                <div className="flex justify-between">
                  <span className="text-blue-100">Ощущается как:</span>
                  <span className="font-semibold">
                    {selectedDay.feelsLike > 0 ? `+${selectedDay.feelsLike}°C` : `${selectedDay.feelsLike}°C`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Ветер:</span>
                  <span className="font-semibold">{selectedDay.windSpeed} км/ч</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Осадки:</span>
                  <span className="font-semibold">{selectedDay.precipitation} мм</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/20">
                {user ? (
                  <>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Личная заметка к дате..."
                      className="w-full px-3 py-2 min-h-[44px] rounded-lg text-slate-900 text-xs mb-2 bg-white"
                    />
                    <button
                      onClick={handleSaveDay}
                      disabled={saving}
                      className="w-full min-h-[44px] bg-white text-blue-700 font-semibold py-2 rounded-lg text-sm hover:bg-blue-50 transition cursor-pointer disabled:opacity-50"
                    >
                      {saving ? 'Сохранение...' : 'Сохранить в мои даты'}
                    </button>
                  </>
                ) : (
                  <p className="text-xs text-blue-100 text-center bg-white/10 p-2.5 rounded-lg">
                    <Link href="/login" className="underline font-semibold text-white">
                      Войдите
                    </Link>{' '}
                    или{' '}
                    <Link href="/register" className="underline font-semibold text-white">
                      зарегистрируйтесь
                    </Link>
                    , чтобы сохранять даты
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {user && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="font-bold text-lg mb-3">Мои сохранённые даты ({user.login})</h2>
          {savedEntries.length === 0 ? (
            <p className="text-sm text-slate-500">Вы ещё не сохранили ни одной даты.</p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {savedEntries.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl border bg-slate-50 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center font-bold text-sm">
                      <span>{item.location.city}</span>
                      <span className="text-blue-600">
                        {item.temperature > 0 ? `+${item.temperature}°C` : `${item.temperature}°C`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 capitalize mb-2">{item.description}</p>
                    <p className="text-xs text-slate-700">{item.note}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSaved(item.id)}
                    className="text-xs text-red-500 hover:underline self-end mt-2 min-h-[44px] px-2 cursor-pointer"
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
