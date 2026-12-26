import { Languages, Scissors, FileText, HelpCircle } from 'lucide-react';

export const QUICK_ACTIONS = [
  {
    id: 'explain-nepali',
    label: 'नेपालीमा बुझाउनुस्',
    icon: Languages,
    prompt:
      'यो topic लाई अझै सरल, दैनिक नेपाली भाषामा (short bullet points मा) बुझाइदिनुहोस् न।',
  },
  {
    id: 'salon-example',
    label: 'Salon Example',
    icon: Scissors,
    prompt:
      'यो topic को एउटा practical beauty salon / parlor उदाहरण (real client scenario सहित) नेपालीमा दिनुहोस्।',
  },
  {
    id: 'exam-notes',
    label: 'Exam Notes (EN)',
    icon: FileText,
    prompt:
      'Give me concise, high-scoring Exam Notes in ENGLISH bullet points for this chapter, including key definitions, anatomy/machine terms, and points to remember.',
  },
  {
    id: 'quiz-me',
    label: 'Quiz Me',
    icon: HelpCircle,
    prompt:
      'मलाई यो chapter बाट ३ वटा Multiple-Choice Questions (MCQs) सोध्नुहोस्। उत्तर अहिले नदिनुहोस्, म उत्तर दिएपछि check गर्दिनुहोस्।',
  },
];

export default function QuickActions({ onSelect, disabled }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 px-3 pb-2 pt-2 sm:flex sm:flex-wrap sm:px-4">
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(action.prompt, action.label)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/90 px-2.5 py-1.5 text-xs font-semibold text-rose-900 shadow-2xs transition hover:border-rose-300 hover:bg-rose-100 active:scale-95 disabled:opacity-45 sm:rounded-full sm:px-3"
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-rose-700" />
            <span className="truncate">{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
