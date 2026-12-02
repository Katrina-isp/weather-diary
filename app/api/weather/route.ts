import { NextResponse } from 'next/server';

function getWeatherInfo(code: number): { text: string; icon: string } {
  if (code === 0) return { text: 'Ясно', icon: '☀️' };
  if (code >= 1 && code <= 3) return { text: 'Переменная облачность', icon: '⛅' };
  if (code === 45 || code === 48) return { text: 'Туман', icon: '🌫️' };
  if (code >= 51 && code <= 55) return { text: 'Морось', icon: '🌦️' };
  if (code >= 61 && code <= 65) return { text: 'Дождь', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { text: 'Снег', icon: '❄️' };
  if (code >= 80 && code <= 82) return { text: 'Ливень', icon: '⛈️' };
  if (code >= 85 && code <= 86) return { text: 'Снегопад', icon: '🌨️' };
  if (code >= 95) return { text: 'Гроза', icon: '⚡' };
  return { text: 'Облачно', icon: '☁️' };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') || 'Новосибирск';

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=ru&format=json`;

    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      return NextResponse.json({ error: 'Город не найден' }, { status: 404 });
    }

    const place = geoData.results[0];

        const weatherUrl =
      'https://api.open-meteo.com/v1/forecast?latitude=' +
      place.latitude +
      '&longitude=' +
      place.longitude +
      '&daily=weathercode,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,windspeed_10m_max&past_days=7&forecast_days=14&timezone=auto';

    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    if (!weatherRes.ok || !weatherData.daily) {
      return NextResponse.json({ error: 'Ошибка получения прогноза' }, { status: 500 });
    }

    const d = weatherData.daily;
    const days = d.time.map((dateStr: string, index: number) => {
      const info = getWeatherInfo(d.weathercode[index]);
      return {
        date: dateStr,
        tempMax: Math.round(d.temperature_2m_max[index]),
        tempMin: Math.round(d.temperature_2m_min[index]),
        feelsLike: Math.round(d.apparent_temperature_max[index]),
        precipitation: d.precipitation_sum[index],
        windSpeed: Math.round(d.windspeed_10m_max[index]),
        description: info.text,
        icon: info.icon,
      };
    });

    return NextResponse.json({
      city: place.name,
      region: place.admin1 || '',
      country: place.country_code || 'RU',
      days,
    });
  } catch {
    return NextResponse.json({ error: 'Ошибка соединения с сервером погоды' }, { status: 500 });
  }
}
