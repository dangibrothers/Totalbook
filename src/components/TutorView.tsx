import { useState, useEffect } from 'react';
import {
  Sparkles,
  ExternalLink,
  Copy,
  Send,
  BookOpen,
  Layers,
  Check,
  Info,
} from 'lucide-react';
import type { AiChatMessage, CourseId, LanguageCode } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSE_MAP } from '../data/courses';
import { buildGeminiStudyPrompt, generateOfflineTutorReply, summarizeNotesLocally } from '../utils/aiTutor';

interface TutorViewProps {
  courseId: CourseId;
  language: LanguageCode;
  t: UIStrings;
  initialTopic?: string;
  onNotify: (title: string, body: string) => void;
}

export function TutorView({ courseId, language, t, initialTopic, onNotify }: TutorViewProps) {
  const course = COURSE_MAP[courseId];
  const [modeTab, setModeTab] = useState<'chat' | 'gemini' | 'flashcards'>('gemini');
  const [topic, setTopic] = useState(initialTopic || course.subjects[0]);
  const [promptMode, setPromptMode] = useState<'explain' | 'quiz' | 'plan' | 'summary'>('explain');
  const [copied, setCopied] = useState(false);

  // Offline tutor chat
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'welcome-ai',
      role: 'assistant',
      text:
        language === 'hi' || language === 'hg'
          ? `Namaste! Main TotalBook Offline Study Tutor hoon (${course.name}). Bina kisi API key ke aap mujhse Electricity, Polity, Cell Biology, Quant Shortcuts, Python/DSA, ya Daily Study Plan pooch sakte hain. Aur deep AI answer ke liye "Open Gemini in Browser" button se 1-click prompt ke saath Gemini kholein!`
          : `Welcome! I’m your TotalBook built-in Study Tutor for ${course.name}. Ask me about Ohm’s Law, Polity Articles, Cell Biology, Quant shortcuts, Python/DSA, or study plans — zero API key required. For live AI responses, use the Gemini Browser Mode tab!`,
      timestamp: new Date().toISOString(),
    },
  ]);

  // Note summarizer & flashcards
  const [rawNotes, setRawNotes] = useState('');
  const [summaryOut, setSummaryOut] = useState<{ bullets: string[]; flashcards: { q: string; a: string }[] } | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      setModeTab('gemini');
    }
  }, [initialTopic]);

  const builtPrompt = buildGeminiStudyPrompt(courseId, topic, language, promptMode);

  const copyText = async (txt: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      onNotify('Prompt Copied', 'Paste it directly inside Gemini (Ctrl+V / Long-press → Paste).');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify('Ready to Copy', 'Select the prompt box text and copy it manually.');
    }
  };

  const launchGeminiBrowser = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || builtPrompt;
    await copyText(finalPrompt);
    window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
  };

  const handleSendChat = (textOverride?: string) => {
    const q = (textOverride ?? input).trim();
    if (!q) return;
    const userMsg: AiChatMessage = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: q,
      timestamp: new Date().toISOString(),
    };
    const reply = generateOfflineTutorReply(q, courseId, language);
    const aiMsg: AiChatMessage = {
      id: 'a-' + (Date.now() + 1),
      role: 'assistant',
      text: reply.text,
      suggestedPrompt: reply.suggestedPrompt,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!textOverride) setInput('');
  };

  const handleSummarize = () => {
    if (!rawNotes.trim()) {
      onNotify('Paste some notes', 'Enter at least 2 lines from your textbook or notebook.');
      return;
    }
    setSummaryOut(summarizeNotesLocally(rawNotes));
    setFlippedIdx(null);
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.tutorTitle}</h1>
        <p className="page-subtitle">{t.tutorSub}</p>
      </div>

      {/* Honest explanation banner */}
      <div className="surface-subtle row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <Info size={18} style={{ color: 'var(--accent-blue)', marginTop: 2, flexShrink: 0 }} />
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          <strong>How zero-API Gemini works:</strong> Browsers cannot securely call Gemini’s paid/API endpoint without a backend key, so TotalBook gives you two 100% free options — <strong>Gemini Browser Mode</strong> (auto-copies your exact course prompt & opens official Gemini in a new tab) and the <strong>Built-in Offline Tutor & Flashcard Maker</strong>.
        </p>
      </div>

      <div className="tabs">
        <button id="tutor-tab-gemini" className={`tab-btn ${modeTab === 'gemini' ? 'active' : ''}`} onClick={() => setModeTab('gemini')}>
          <Sparkles size={15} /> Gemini Browser Mode
        </button>
        <button id="tutor-tab-chat" className={`tab-btn ${modeTab === 'chat' ? 'active' : ''}`} onClick={() => setModeTab('chat')}>
          <BookOpen size={15} /> Offline Study Chat
        </button>
        <button id="tutor-tab-flashcards" className={`tab-btn ${modeTab === 'flashcards' ? 'active' : ''}`} onClick={() => setModeTab('flashcards')}>
          <Layers size={15} /> Notes → Flashcards
        </button>
      </div>

      {modeTab === 'gemini' && (
        <div className="surface stack-md">
          <div className="grid-2">
            <div>
              <label className="field-label" htmlFor="gemini-topic">Topic / Chapter Name</label>
              <input
                id="gemini-topic"
                className="input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Ohm's Law, Fundamental Rights, Quadratic Equations"
              />
            </div>
            <div>
              <label className="field-label">What should Gemini do?</label>
              <div className="chip-row">
                {[
                  { id: 'explain', label: 'Explain Concept' },
                  { id: 'quiz', label: 'Take 5-MCQ Test' },
                  { id: 'summary', label: 'Quick Summary' },
                  { id: 'plan', label: '7-Day Plan' },
                ].map((m) => (
                  <button
                    key={m.id}
                    className={`chip ${promptMode === m.id ? 'active' : ''}`}
                    onClick={() => setPromptMode(m.id as typeof promptMode)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="field-label">Auto-built prompt ({course.shortName} • {language.toUpperCase()})</label>
            <textarea
              className="textarea"
              style={{ minHeight: 110, background: 'var(--bg-subtle)' }}
              readOnly
              value={builtPrompt}
            />
          </div>

          <div className="row-wrap">
            <button id="btn-launch-gemini" className="btn btn-primary" onClick={() => launchGeminiBrowser()}>
              <Sparkles size={16} /> {t.openGeminiBrowser} <ExternalLink size={14} />
            </button>
            <button className="btn btn-secondary" onClick={() => copyText(builtPrompt)}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy Prompt Only'}
            </button>
          </div>
        </div>
      )}

      {modeTab === 'chat' && (
        <div className="surface stack-md">
          <div className="chip-row">
            {['Ohm’s law & circuits', 'Polity key articles', 'Cell biology & DNA', 'SSC percentage tricks', 'Python & DSA tips', 'Daily study plan'].map((p) => (
              <button key={p} className="chip" onClick={() => handleSendChat(p)}>
                {p}
              </button>
            ))}
          </div>

          <div className="ai-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`msg-bubble ${msg.role === 'user' ? 'mine' : ''}`}
                style={{ whiteSpace: 'pre-wrap' }}
              >
                <div>{msg.text}</div>
                {msg.suggestedPrompt && (
                  <button
                    className="btn btn-soft btn-sm"
                    style={{ marginTop: 8, alignSelf: 'flex-start' }}
                    onClick={() => launchGeminiBrowser(msg.suggestedPrompt)}
                  >
                    <Sparkles size={13} /> Ask Gemini Deeply <ExternalLink size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
          >
            <input
              id="offline-tutor-input"
              className="input"
              placeholder="Ask any topic or study strategy..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button id="offline-tutor-send" className="btn btn-primary" type="submit">
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      )}

      {modeTab === 'flashcards' && (
        <div className="surface stack-md">
          <div>
            <label className="field-label" htmlFor="notes-input">Paste textbook paragraph or notes</label>
            <textarea
              id="notes-input"
              className="textarea"
              style={{ minHeight: 140 }}
              placeholder="Example: Ohm's law states V = IR at constant temperature. Power P = VI = I²R. Article 32 grants Right to Constitutional Remedies..."
              value={rawNotes}
              onChange={(e) => setRawNotes(e.target.value)}
            />
          </div>
          <div className="row-wrap">
            <button id="btn-generate-flashcards" className="btn btn-primary" onClick={handleSummarize}>
              <Layers size={16} /> Generate Summary & Flashcards
            </button>
            <button
              className="btn btn-secondary"
              onClick={() =>
                setRawNotes(
                  'Mitochondria: Powerhouse of cell producing ATP with own circular DNA. Ribosomes: Non-membrane-bound organelles doing protein synthesis. Article 21A: Free and compulsory education for ages 6 to 14 years. 44th Amendment 1978: Moved Right to Property to Article 300A.'
                )
              }
            >
              Try Sample Notes
            </button>
          </div>

          {summaryOut && (
            <div className="stack-md" style={{ marginTop: 8 }}>
              <div className="surface-subtle stack-sm">
                <h3>Quick Bullet Summary</h3>
                {summaryOut.bullets.map((b, i) => (
                  <p key={i} style={{ fontSize: '0.9rem' }}>• {b}</p>
                ))}
              </div>
              <h3>Interactive Revision Flashcards (click to flip)</h3>
              <div className="grid-2">
                {summaryOut.flashcards.map((fc, idx) => {
                  const flipped = flippedIdx === idx;
                  return (
                    <button
                      key={idx}
                      className="surface"
                      style={{
                        textAlign: 'left',
                        minHeight: 112,
                        background: flipped ? 'var(--brand-soft)' : 'var(--bg-surface)',
                        borderColor: flipped ? 'var(--brand-primary)' : 'var(--border-light)',
                      }}
                      onClick={() => setFlippedIdx(flipped ? null : idx)}
                    >
                      <span className="tag" style={{ marginBottom: 6 }}>{flipped ? 'Answer' : `Card ${idx + 1} • Question`}</span>
                      <div style={{ fontWeight: flipped ? 500 : 600, fontSize: '0.92rem' }}>
                        {flipped ? fc.a : fc.q}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
