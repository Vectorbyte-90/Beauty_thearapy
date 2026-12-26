import { useState, useRef, useEffect } from 'react';
import { Send, KeyRound, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import MediaCard from './MediaCard';
import QuickActions from './QuickActions';
import ChatMessage from './ChatMessage';

export default function ChatView({
  chapter,
  chapterIndex,
  totalChapters,
  messages,
  isLoading,
  apiConfigured,
  speechSupported,
  speakingId,
  onToggleSpeak,
  onSendMessage,
  onNavigateChapter,
}) {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const prevChapterIdRef = useRef(chapter?.id);

  useEffect(() => {
    const chapterChanged = prevChapterIdRef.current !== chapter?.id;
    prevChapterIdRef.current = chapter?.id;

    if (chapterChanged || messages.length <= 1) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading, chapter?.id]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable Lesson & Chat Area */}
      <div ref={scrollContainerRef} className="safe-x flex-1 overflow-y-auto px-3 pb-4 pt-3 sm:px-5">
        <div className="mx-auto max-w-2xl space-y-3.5">
          {/* Media Card at Top of Lesson */}
          <MediaCard chapter={chapter} />

          {/* Missing API Key Setup Notice */}
          {!apiConfigured && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold text-amber-900">
                    Gemini API Key Required
                  </p>
                  <p className="mt-1">
                    Create a <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env</code> file
                    in the project root and add:
                  </p>
                  <pre className="mt-1.5 overflow-x-auto rounded-lg bg-amber-100/80 px-2.5 py-1.5 font-mono text-[11px]">
                    VITE_GEMINI_API_KEY=your_api_key_here
                  </pre>
                  <p className="mt-1 text-amber-800">
                    Then restart Vite to chat with your Nepali AI Beauty Therapy Tutor.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Chat Thread */}
          <div className="space-y-3">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                speechSupported={speechSupported}
                isSpeaking={speakingId === msg.id}
                onToggleSpeak={onToggleSpeak}
              />
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-pink-200 text-rose-800">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                </div>
                <div className="rounded-2xl rounded-tl-md border border-rose-100 bg-white px-4 py-3 shadow-2xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-rose-400 [animation-delay:-0.25s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-rose-500 [animation-delay:-0.12s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-rose-600" />
                    <span className="ml-1.5 text-xs font-medium text-slate-500">
                      शिक्षिका लेख्दै हुनुहुन्छ...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chapter Navigation Footer */}
          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              disabled={chapterIndex <= 0}
              onClick={() => onNavigateChapter(chapterIndex - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-100 bg-white px-3 py-2 font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-900 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <span className="text-[11px] font-medium text-slate-400">
              Chapter {chapterIndex + 1} of {totalChapters}
            </span>

            <button
              type="button"
              disabled={chapterIndex >= totalChapters - 1}
              onClick={() => onNavigateChapter(chapterIndex + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-100 bg-white px-3 py-2 font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-900 disabled:opacity-35"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div ref={bottomRef} className="h-1" />
        </div>
      </div>

      {/* Sticky Bottom Action Bar & Message Composer */}
      <div className="safe-bottom safe-x shrink-0 border-t border-rose-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-2xl">
          <QuickActions
            disabled={isLoading}
            onSelect={(prompt) => onSendMessage(prompt)}
          />

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 px-3 pb-3 sm:px-4"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="कुनै प्रश्न सोध्नुहोस् (नेपाली वा English मा)..."
              className="max-h-28 min-h-[44px] flex-1 resize-none rounded-2xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-100 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-700 to-pink-700 text-white shadow-sm transition hover:from-rose-800 hover:to-pink-800 active:scale-95 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
