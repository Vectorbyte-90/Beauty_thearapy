import { useState, useEffect, useCallback, useRef } from 'react';

function cleanTextForSpeech(markdownText) {
  if (!markdownText) return '';
  return markdownText
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•+]\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/[>#|~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickBestNepaliVoice(voices) {
  if (!voices || voices.length === 0) return null;

  // 1. Exact Nepali voice (ne-NP or ne)
  const nepali =
    voices.find((v) => v.lang?.toLowerCase() === 'ne-np') ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('ne')) ||
    voices.find((v) => v.name?.toLowerCase().includes('nepali'));
  if (nepali) return nepali;

  // 2. Hindi Devanagari voice (widely installed on Android & iOS, reads Devanagari clearly)
  const hindi =
    voices.find((v) => v.lang?.toLowerCase() === 'hi-in') ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('hi')) ||
    voices.find((v) => v.name?.toLowerCase().includes('hindi'));
  if (hindi) return hindi;

  // 3. Indian English fallback or default
  return (
    voices.find((v) => v.lang?.toLowerCase() === 'en-in') ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

export function useSpeech() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [speakingId, setSpeakingId] = useState(null);
  const [voices, setVoices] = useState([]);
  const activeIdRef = useRef(null);

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) {
        setVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    activeIdRef.current = null;
    setSpeakingId(null);
  }, [isSupported]);

  const toggleSpeak = useCallback(
    (id, rawText) => {
      if (!isSupported) return;

      // If tapping the currently playing message, stop it
      if (activeIdRef.current === id) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const text = cleanTextForSpeech(rawText);
      if (!text) return;

      const utterance = new window.SpeechSynthesisUtterance(text);
      const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const preferredVoice = pickBestNepaliVoice(availableVoices);

      if (preferredVoice) {
        utterance.voice = preferredVoice;
        utterance.lang = preferredVoice.lang;
      } else {
        utterance.lang = 'ne-NP';
      }

      utterance.rate = 0.96;
      utterance.pitch = 1.02;

      utterance.onstart = () => {
        activeIdRef.current = id;
        setSpeakingId(id);
      };

      utterance.onend = () => {
        if (activeIdRef.current === id) {
          activeIdRef.current = null;
          setSpeakingId(null);
        }
      };

      utterance.onerror = () => {
        if (activeIdRef.current === id) {
          activeIdRef.current = null;
          setSpeakingId(null);
        }
      };

      activeIdRef.current = id;
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, voices, stop]
  );

  return {
    isSupported,
    speakingId,
    toggleSpeak,
    stop,
  };
}
