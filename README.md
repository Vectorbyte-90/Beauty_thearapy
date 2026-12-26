# Beauty Therapy & Cosmetology AI Tutor

A mobile-first interactive AI Tutor Progressive Web App (PWA) built with React, Vite, Tailwind CSS, and the Google Gemini API (`gemini-3.5-flash`) for the 31-chapter Beauty Therapy & Cosmetology syllabus.

## Features

- **31-Chapter Collapsible Mobile Drawer:** Organized into 6 modules matching the course syllabus with exact page numbers, topic search, progress bar, and `localStorage` completion checkboxes.
- **Lesson Media Cards & Tap-to-Zoom Lightbox:** Displays chapter anatomy/machine diagrams with pinch/tap zoom and responsive 16:9 lazy-loaded YouTube embeds. Chapters without custom media automatically show compact **Search Diagram** (Google Images) and **Watch Demo** (YouTube) buttons.
- **Nepali-Speaking AI Tutor (`gemini-3.5-flash`):** Explains every topic in clear, everyday Nepali (Devanagari script) while keeping technical, anatomy, machine, and exam terms in English, ending every explanation with a quick check-in quiz question.
- **One-Tap Action Buttons:** `नेपालीमा बुझाउनुस्`, `Salon Example`, `Exam Notes (EN)`, and `Quiz Me`.
- **Voice Note Listen Button (TTS):** Uses the Web Speech API (`ne-NP` / `hi-IN`) so students can listen to explanations aloud.
- **PWA Support:** Includes `manifest.json`, mobile viewport meta tags, app icons, and service worker for **Add to Home Screen**.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and add your Gemini API key:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Adding Custom Diagrams & Videos

- **Images:** Drop compressed `.jpg`, `.png`, or `.svg` diagrams into `public/images/` and set `"imageUrl": "/images/your-file.png"` (and `"imageCaption"`) in `src/data/syllabus.json`.
- **Videos:** Paste a YouTube embed link (or standard YouTube link) into `"videoUrl"` and set `"videoTitle"` in `src/data/syllabus.json`.
