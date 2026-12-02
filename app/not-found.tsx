import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center my-12">
      <p className="text-5xl font-extrabold text-blue-600 mb-3">404</p>
      <h1 className="text-xl font-bold text-slate-900 mb-2">Страница не найдена</h1>
      <p className="text-sm text-slate-500 mb-6">
        Запрашиваемая страница не существует или была перемещена.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[44px] bg-blue-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-700 transition"
      >
        Вернуться на главную
      </Link>
    </div>
  );
}
