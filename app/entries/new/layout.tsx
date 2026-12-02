import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Новая запись о погоде — Погодный календарь',
  description: 'Добавление новой погодной заметки с автоматической загрузкой данных о температуре.',
};

export default function NewEntryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
