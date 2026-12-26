import { useState, useMemo } from 'react';
import {
  X,
  Check,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Search,
  Image as ImageIcon,
  PlayCircle,
} from 'lucide-react';
import { groupSyllabusByModule } from '../utils/syllabus';

export default function SyllabusDrawer({
  isOpen,
  onClose,
  chapters,
  activeChapterId,
  completedIds,
  onSelectChapter,
  onToggleComplete,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedModules, setCollapsedModules] = useState({});

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const completedCount = completedIds.length;
  const totalCount = chapters.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? chapters.filter(
          (ch) =>
            ch.title.toLowerCase().includes(q) ||
            ch.module.toLowerCase().includes(q) ||
            String(ch.pageNo).includes(q) ||
            String(ch.id) === q
        )
      : chapters;
    return groupSyllabusByModule(filtered);
  }, [chapters, searchQuery]);

  const toggleModule = (moduleName) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleName]: !prev[moduleName],
    }));
  };

  const drawerContent = (
    <div className="flex h-full flex-col bg-white safe-left">
      {/* Drawer Header */}
      <div className="safe-top-drawer border-b border-rose-100 bg-gradient-to-br from-rose-900 via-rose-800 to-pink-800 px-4 pb-4 text-white">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <BookOpen className="h-5 w-5 text-rose-100" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">Beauty Therapy</h2>
              <p className="text-xs text-rose-200">{totalCount}-Chapter AI Tutor</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close syllabus menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-rose-100">
            <span>Course Progress</span>
            <span>
              {completedCount} / {totalCount} ({progressPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-emerald-300 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="border-b border-rose-100 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic or page no..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-100"
          />
        </div>
      </div>

      {/* Grouped Topics List */}
      <nav aria-label="Course syllabus" className="safe-bottom flex-1 overflow-y-auto px-2.5 py-2">
        {filteredGroups.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-slate-500">
            No chapters match "{searchQuery}".
          </p>
        ) : (
          <div className="space-y-3 pb-6">
            {filteredGroups.map((group) => {
              const isCollapsed = Boolean(collapsedModules[group.module]) && !searchQuery.trim();
              const moduleDone = group.chapters.filter((c) => completedSet.has(c.id)).length;

              return (
                <div key={group.module} className="rounded-xl border border-rose-100/80 bg-rose-50/30">
                  <button
                    type="button"
                    onClick={() => toggleModule(group.module)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 shrink-0 text-rose-700" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-rose-700" />
                      )}
                      <span className="truncate text-xs font-bold uppercase tracking-wide text-rose-900">
                        {group.module}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-100">
                      {moduleDone}/{group.chapters.length}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <ul className="space-y-1 px-1.5 pb-2">
                      {group.chapters.map((chapter) => {
                        const isActive = chapter.id === activeChapterId;
                        const isDone = completedSet.has(chapter.id);

                        return (
                          <li key={chapter.id}>
                            <div
                              className={`flex items-start gap-2 rounded-xl px-2 py-2 transition ${
                                isActive
                                  ? 'bg-rose-900 text-white shadow-sm'
                                  : 'bg-white text-slate-800 hover:bg-rose-50/80'
                              }`}
                            >
                              {/* Completion Checkbox */}
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={isDone}
                                aria-label={`Mark ${chapter.title} as ${isDone ? 'incomplete' : 'completed'}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleComplete(chapter.id);
                                }}
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition active:scale-90 ${
                                  isDone
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : isActive
                                      ? 'border-rose-300 bg-rose-800/50 hover:border-white'
                                      : 'border-slate-300 bg-white hover:border-rose-400'
                                }`}
                              >
                                {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </button>

                              {/* Select Chapter Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectChapter(chapter.id);
                                  onClose();
                                }}
                                className="min-w-0 flex-1 text-left"
                              >
                                <p
                                  className={`text-sm font-medium leading-snug ${
                                    isDone && !isActive ? 'text-slate-500 line-through decoration-slate-300' : ''
                                  }`}
                                >
                                  <span className="mr-1 opacity-75">{chapter.id}.</span>
                                  {chapter.title}
                                </p>
                                <div className="mt-1 flex items-center gap-2 text-[11px]">
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-medium ${
                                      isActive
                                        ? 'bg-white/15 text-rose-100'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    Page {chapter.pageNo}
                                  </span>
                                  {chapter.imageUrl && (
                                    <span
                                      className={`inline-flex items-center gap-0.5 ${
                                        isActive ? 'text-rose-200' : 'text-rose-600'
                                      }`}
                                      title="Has diagram"
                                    >
                                      <ImageIcon className="h-3 w-3" />
                                    </span>
                                  )}
                                  {chapter.videoUrl && (
                                    <span
                                      className={`inline-flex items-center gap-0.5 ${
                                        isActive ? 'text-rose-200' : 'text-rose-600'
                                      }`}
                                      title="Has video"
                                    >
                                      <PlayCircle className="h-3 w-3" />
                                    </span>
                                  )}
                                </div>
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-80 shrink-0 border-r border-rose-100 bg-white lg:block">
        {drawerContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        {/* Backdrop */}
        <div
          onClick={onClose}
          className={`fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity duration-200 ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Slide Panel */}
        <div
          className={`fixed inset-y-0 left-0 w-[86vw] max-w-sm shadow-2xl transition-transform duration-250 ease-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {drawerContent}
        </div>
      </div>
    </>
  );
}
