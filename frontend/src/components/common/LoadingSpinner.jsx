export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500 dark:text-slate-400">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-600 dark:border-t-indigo-400" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
      {message}
    </div>
  );
}
