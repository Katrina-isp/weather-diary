import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Регистрация пользователя — Погодный календарь',
  description: 'Создание новой учётной записи для ведения личного дневника погодных наблюдений.',
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
