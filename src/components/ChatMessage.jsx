import ReactMarkdown from 'react-markdown';
import { Volume2, Square, Sparkles, AlertCircle } from 'lucide-react';

export default function ChatMessage({
  message,
  isSpeaking,
  speechSupported,
  onToggleSpeak,
}) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-rose-700 to-pink-700 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-xs sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-2xs ${
          message.isError
            ? 'bg-amber-100 text-amber-700'
            : 'bg-gradient-to-br from-rose-100 to-pink-200 text-rose-800'
        }`}
      >
        {message.isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
      </div>

      <div
        className={`min-w-0 max-w-[88%] rounded-2xl rounded-tl-md border px-3.5 py-3 shadow-2xs sm:max-w-[80%] ${
          message.isError
            ? 'border-amber-200 bg-amber-50/90 text-amber-950'
            : 'border-rose-100 bg-white text-slate-800'
        }`}
      >
        <div className="tutor-markdown text-[14.5px] leading-relaxed">
          <ReactMarkdown>{message.text}</ReactMarkdown>
        </div>

        {/* Bottom Listen (TTS) Bar */}
        {speechSupported && !message.isError && (
          <div className="mt-2.5 flex items-center justify-between border-t border-rose-50 pt-2">
            <button
              type="button"
              onClick={() => onToggleSpeak(message.id, message.text)}
              aria-label={isSpeaking ? 'Stop reading aloud' : 'Listen to explanation'}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition active:scale-95 ${
                isSpeaking
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span>रोक्नुहोस् (Stop)</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>सुन्नुहोस् (Listen)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
