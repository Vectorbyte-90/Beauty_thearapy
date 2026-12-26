import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import rawSyllabus from './data/syllabus.json';
import { normalizeSyllabus } from './utils/syllabus';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useSpeech } from './hooks/useSpeech';
import {
  isGeminiConfigured,
  generateChapterGreeting,
  sendTutorMessage,
  getFriendlyErrorMessage,
} from './services/gemini';
import Header from './components/Header';
import SyllabusDrawer from './components/SyllabusDrawer';
import ChatView from './components/ChatView';

function createMsgId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildOfflineGreeting(chapter) {
  return `नमस्ते! आजको कक्षामा स्वागत छ। 🌸

आज हामी **${chapter.title}** (Page ${chapter.pageNo}) पाठ सुरु गर्दैछौं।

- माथि दिइएको **Diagram / Video** बाट यो topic को दृश्य बुझ्न सक्नुहुन्छ।
- तलको **नेपालीमा बुझाउनुस्**, **Salon Example**, **Exam Notes (EN)**, वा **Quiz Me** बटन थिचेर सजिलै अभ्यास गर्न सक्नुहुन्छ।
- हरेक उत्तरको तल रहेको **सुन्नुहोस् (Listen)** बटन थिचेर voice note जस्तै सुन्न सकिन्छ।

*(AI Tutor सँग लाइभ कुराकानी गर्न कृपया \`.env\` file मा \`VITE_GEMINI_API_KEY\` राख्नुहोस्।)*`;
}

export default function App() {
  const chapters = useMemo(() => normalizeSyllabus(rawSyllabus), []);
  const apiConfigured = isGeminiConfigured();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [completedIds, setCompletedIds] = useLocalStorage('bt_tutor_completed_v1', []);
  const [activeChapterId, setActiveChapterId] = useLocalStorage(
    'bt_tutor_active_chapter_v1',
    chapters[0]?.id ?? 1
  );
  const [chatsByChapter, setChatsByChapter] = useLocalStorage('bt_tutor_chats_v1', {});
  const [loadingChapterId, setLoadingChapterId] = useState(null);

  const { isSupported: speechSupported, speakingId, toggleSpeak, stop: stopSpeech } = useSpeech();
  const requestCounterRef = useRef(0);
  const greetingInFlightRef = useRef(new Set());
  const autoRetriedRef = useRef(new Set());

  const chapterIndex = useMemo(() => {
    const idx = chapters.findIndex((ch) => ch.id === activeChapterId);
    return idx >= 0 ? idx : 0;
  }, [chapters, activeChapterId]);

  const activeChapter = chapters[chapterIndex] ?? chapters[0];
  const activeKey = String(activeChapter?.id ?? 1);
  const activeMessages = chatsByChapter[activeKey] || [];
  const isCompleted = completedIds.includes(activeChapter?.id);
  const isLoading = loadingChapterId === activeChapter?.id;

  const appendMessage = useCallback(
    (chapterId, message) => {
      const key = String(chapterId);
      setChatsByChapter((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), message],
      }));
    },
    [setChatsByChapter]
  );

  // Trigger automatic Nepali greeting when opening a chapter with no valid messages yet
  useEffect(() => {
    if (!activeChapter) return;
    const key = String(activeChapter.id);
    const existing = chatsByChapter[key];
    const hasOnlyOfflineIntro =
      existing && existing.length === 1 && existing[0].isOfflineIntro;
    const hasRecoverableError =
      existing &&
      existing.length === 1 &&
      existing[0].isError &&
      !autoRetriedRef.current.has(key);

    if (
      existing &&
      existing.length > 0 &&
      !(apiConfigured && (hasOnlyOfflineIntro || hasRecoverableError))
    ) {
      return;
    }
    if (greetingInFlightRef.current.has(key)) return;
    if (hasRecoverableError) {
      autoRetriedRef.current.add(key);
    }

    if (!apiConfigured) {
      setChatsByChapter((prev) => {
        if (prev[key] && prev[key].length > 0) return prev;
        return {
          ...prev,
          [key]: [
            {
              id: createMsgId(),
              role: 'model',
              text: buildOfflineGreeting(activeChapter),
              isOfflineIntro: true,
            },
          ],
        };
      });
      return;
    }

    greetingInFlightRef.current.add(key);
    const reqId = ++requestCounterRef.current;
    setLoadingChapterId(activeChapter.id);

    generateChapterGreeting(activeChapter)
      .then((replyText) => {
        setChatsByChapter((prev) => {
          const curr = prev[key];
          const currIsPlaceholder =
            curr && curr.length === 1 && (curr[0].isOfflineIntro || curr[0].isError);
          if (curr && curr.length > 0 && !currIsPlaceholder) return prev;
          return {
            ...prev,
            [key]: [
              {
                id: createMsgId(),
                role: 'model',
                text: replyText,
              },
            ],
          };
        });
      })
      .catch((error) => {
        setChatsByChapter((prev) => {
          const curr = prev[key];
          const currIsPlaceholder =
            curr && curr.length === 1 && (curr[0].isOfflineIntro || curr[0].isError);
          if (curr && curr.length > 0 && !currIsPlaceholder) return prev;
          return {
            ...prev,
            [key]: [
              {
                id: createMsgId(),
                role: 'model',
                text: getFriendlyErrorMessage(error),
                isError: true,
              },
            ],
          };
        });
      })
      .finally(() => {
        greetingInFlightRef.current.delete(key);
        if (requestCounterRef.current === reqId) {
          setLoadingChapterId((curr) => (curr === activeChapter.id ? null : curr));
        }
      });
  }, [activeChapter, apiConfigured, chatsByChapter, setChatsByChapter]);

  const handleSelectChapter = useCallback(
    (id) => {
      stopSpeech();
      setActiveChapterId(id);
    },
    [setActiveChapterId, stopSpeech]
  );

  const handleNavigateChapter = useCallback(
    (nextIndex) => {
      const target = chapters[nextIndex];
      if (target) {
        handleSelectChapter(target.id);
      }
    },
    [chapters, handleSelectChapter]
  );

  const handleToggleComplete = useCallback(
    (id) => {
      setCompletedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [setCompletedIds]
  );

  const handleResetChat = useCallback(() => {
    if (!activeChapter) return;
    stopSpeech();
    const key = String(activeChapter.id);
    greetingInFlightRef.current.delete(key);
    setChatsByChapter((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, [activeChapter, setChatsByChapter, stopSpeech]);

  const handleSendMessage = useCallback(
    async (text) => {
      if (!activeChapter || !text.trim()) return;

      stopSpeech();
      const chapter = activeChapter;
      const key = String(chapter.id);
      const priorMessages = (chatsByChapter[key] || []).filter((m) => !m.isOfflineIntro);

      const userMsg = {
        id: createMsgId(),
        role: 'user',
        text: text.trim(),
      };

      appendMessage(chapter.id, userMsg);

      const reqId = ++requestCounterRef.current;
      setLoadingChapterId(chapter.id);

      try {
        const replyText = await sendTutorMessage({
          chapter,
          history: priorMessages,
          userMessage: userMsg.text,
        });

        appendMessage(chapter.id, {
          id: createMsgId(),
          role: 'model',
          text: replyText,
        });
      } catch (error) {
        appendMessage(chapter.id, {
          id: createMsgId(),
          role: 'model',
          text: getFriendlyErrorMessage(error),
          isError: true,
        });
      } finally {
        if (requestCounterRef.current === reqId) {
          setLoadingChapterId((curr) => (curr === chapter.id ? null : curr));
        }
      }
    },
    [activeChapter, chatsByChapter, appendMessage, stopSpeech]
  );

  if (!activeChapter) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-center text-slate-600">
        No chapters found in <code className="mx-1 font-mono">src/data/syllabus.json</code>.
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-rose-50/40">
      <SyllabusDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        chapters={chapters}
        activeChapterId={activeChapter.id}
        completedIds={completedIds}
        onSelectChapter={handleSelectChapter}
        onToggleComplete={handleToggleComplete}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          chapter={activeChapter}
          isCompleted={isCompleted}
          onToggleComplete={handleToggleComplete}
          onOpenDrawer={() => setDrawerOpen(true)}
          onResetChat={handleResetChat}
          completedCount={completedIds.length}
          totalCount={chapters.length}
          isLoading={isLoading}
        />

        <ChatView
          chapter={activeChapter}
          chapterIndex={chapterIndex}
          totalChapters={chapters.length}
          messages={activeMessages}
          isLoading={isLoading}
          apiConfigured={apiConfigured}
          speechSupported={speechSupported}
          speakingId={speakingId}
          onToggleSpeak={toggleSpeak}
          onSendMessage={handleSendMessage}
          onNavigateChapter={handleNavigateChapter}
        />
      </div>
    </div>
  );
}
