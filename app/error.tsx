'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    void error;
  }, [error]);

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-red-200 shadow-sm text-center my-12">
      <h1 className="text-xl font-bold text-red-600 mb-2">Произошла ошибка</h1>
      <p className="text-sm text-slate-600 mb-6">
        Не удалось загрузить данные страницы. Попробуйте обновить экран.
      </p>
      <button
        onClick={() => reset()}
        className="min-h-[44px] bg-blue-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-700 transition cursor-pointer"
      >
        Повторить попытку
      </button>
    </div>
  );
}
