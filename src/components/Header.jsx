import { Menu, CheckCircle2, Circle, RotateCcw, Sparkles } from 'lucide-react';

export default function Header({
  chapter,
  isCompleted,
  onToggleComplete,
  onOpenDrawer,
  onResetChat,
  completedCount,
  totalCount,
  isLoading,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-rose-100 bg-white/95 backdrop-blur-md">
      <div className="flex items-center gap-2.5 px-3 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open syllabus menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-100 bg-rose-50/70 text-rose-900 active:scale-95 transition hover:bg-rose-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span className="truncate">{chapter?.module}</span>
            <span className="shrink-0 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-800">
              Pg. {chapter?.pageNo}
            </span>
          </div>
          <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
            {chapter?.id}. {chapter?.title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => chapter && onToggleComplete(chapter.id)}
            title={isCompleted ? 'Mark chapter incomplete' : 'Mark chapter completed'}
            className={`flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold transition active:scale-95 ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-800'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{isCompleted ? 'Done' : 'Mark Done'}</span>
          </button>

          <button
            type="button"
            onClick={onResetChat}
            disabled={isLoading}
            title="Restart this chapter chat"
            aria-label="Restart this chapter chat"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-800 active:scale-95 disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <span className="hidden rounded-full bg-rose-900/5 px-2.5 py-1 text-xs font-semibold text-rose-900 md:inline-block">
            {completedCount}/{totalCount}
          </span>
        </div>
      </div>
    </header>
  );
}
