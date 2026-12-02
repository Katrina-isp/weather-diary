import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Вход в аккаунт — Погодный календарь',
  description: 'Авторизация в личном кабинете сервиса Погодный календарь для сохранения заметок.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
