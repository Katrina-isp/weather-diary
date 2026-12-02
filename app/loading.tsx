export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-slate-500">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm">Загрузка данных...</p>
    </div>
  );
}
