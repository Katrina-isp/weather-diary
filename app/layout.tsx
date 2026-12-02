import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Погодный календарь — прогноз и дневник погоды',
  description: 'Интерактивный календарь погоды по городам России на 3 недели с возможностью вести личные заметки.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={`${inter.className} bg-slate-50 text-slate-900 min-h-screen flex flex-col`}>
        <Navbar />
        <main className="max-w-5xl w-full mx-auto px-4 py-8 flex-1">
          {children}
        </main>
        <footer className="text-center text-xs text-slate-400 py-6 border-t">
          Погодный календарь
        </footer>
      </body>
    </html>
  );
}
