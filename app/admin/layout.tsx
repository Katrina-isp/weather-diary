import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Панель администратора — Погодный календарь',
  description: 'Управление списком городов быстрого доступа, просмотр статистики и модерация записей.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
