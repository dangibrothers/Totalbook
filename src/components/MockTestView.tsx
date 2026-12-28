import { useState, useEffect, useCallback } from 'react';
import {
  ClipboardCheck,
  Clock,
  Flag,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Bell,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { CourseId, LanguageCode, MockQuestion, TestAttempt } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSE_MAP } from '../data/courses';
import { EXTENDED_COURSES } from '../data/extendedCourses';
import { MOCK_QUESTIONS } from '../data/mockQuestions';

interface MockTestViewProps {
  courseId: CourseId;
  language: LanguageCode;
  t: UIStrings;
  history: TestAttempt[];
  initialSubject?: string;
  onCompleteAttempt: (attempt: TestAttempt) => void;
  onAddRevisionTopics: (topics: { topic: string; subject: string }[]) => void;
  onShareScoreToGroup: (summaryText: string) => void;
  onAskGeminiAbout: (topic: string) => void;
}

export function MockTestView({
  courseId,
  language,
  t,
  history,
  initialSubject,
  onCompleteAttempt,
  onAddRevisionTopics,
  onShareScoreToGroup,
  onAskGeminiAbout,
}: MockTestViewProps) {
  const course = COURSE_MAP[courseId];
  const [stage, setStage] = useState<'setup' | 'running' | 'result'>('setup');
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || 'All');
  const [questionCount, setQuestionCount] = useState(5);
  const [negativeMarking, setNegativeMarking] = useState(courseId === 'jee' || courseId === 'neet' || courseId === 'upsc');
  const [minutesLimit, setMinutesLimit] = useState(8);

  const [activeQuestions, setActiveQuestions] = useState<MockQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(480);
  const [startTimestamp, setStartTimestamp] = useState(0);
  const [lastAttempt, setLastAttempt] = useState<TestAttempt | null>(null);

  useEffect(() => {
    if (initialSubject) setSelectedSubject(initialSubject);
  }, [initialSubject]);

  const availableSubjects = Array.from(
    new Set([
      ...course.subjects,
      ...MOCK_QUESTIONS.filter((q) => courseId === 'general' || q.courses.includes(courseId)).map((q) => q.subject),
    ])
  );

  const finishTest = useCallback(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const weakSet = new Map<string, string>();

    activeQuestions.forEach((q) => {
      const chosen = answers[q.id];
      if (chosen === undefined) {
        skipped += 1;
      } else if (chosen === q.correctIndex) {
        correct += 1;
      } else {
        wrong += 1;
        weakSet.set(q.topic, q.subject);
      }
    });

    const maxScore = activeQuestions.length * 4;
    const rawScore = correct * 4 - (negativeMarking ? wrong * 1 : 0);
    const attempt: TestAttempt = {
      id: 'att-' + Date.now(),
      date: new Date().toISOString(),
      courseId,
      subject: selectedSubject,
      totalQuestions: activeQuestions.length,
      correct,
      wrong,
      skipped,
      score: rawScore,
      maxScore,
      durationSec: Math.max(1, Math.round((Date.now() - startTimestamp) / 1000)),
      weakTopics: Array.from(weakSet.keys()),
    };

    setLastAttempt(attempt);
    setStage('result');
    onCompleteAttempt(attempt);
  }, [activeQuestions, answers, courseId, negativeMarking, onCompleteAttempt, selectedSubject, startTimestamp]);

  useEffect(() => {
    if (stage !== 'running') return;
    if (secondsLeft <= 0) {
      finishTest();
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [stage, secondsLeft, finishTest]);

  const startTest = () => {
    const coursePool = MOCK_QUESTIONS.filter((q) => {
      const courseMatch = courseId === 'general' || q.courses.includes(courseId);
      const subjMatch = selectedSubject === 'All' || q.subject === selectedSubject;
      return courseMatch && subjMatch;
    });
    const fallbackPool =
      coursePool.length >= 3
        ? coursePool
        : MOCK_QUESTIONS.filter((q) => selectedSubject === 'All' || q.subject === selectedSubject);
    const finalPool = (fallbackPool.length > 0 ? fallbackPool : MOCK_QUESTIONS).slice();
    // Gentle deterministic shuffle
    for (let i = finalPool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [finalPool[i], finalPool[j]] = [finalPool[j], finalPool[i]];
    }

    const picked = finalPool.slice(0, Math.min(questionCount, finalPool.length));
    setActiveQuestions(picked);
    setAnswers({});
    setMarked({});
    setCurrentIdx(0);
    setSecondsLeft(minutesLimit * 60);
    setStartTimestamp(Date.now());
    setStage('running');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const useHindiExplanation = language === 'hi' || language === 'hg';

  if (stage === 'running' && activeQuestions[currentIdx]) {
    const q = activeQuestions[currentIdx];
    const selectedOpt = answers[q.id];

    return (
      <div className="stack-md">
        <div className="surface row-between">
          <div>
            <span className="tag tag-green">{course.shortName}</span>{' '}
            <strong style={{ marginLeft: 6 }}>
              Question {currentIdx + 1} of {activeQuestions.length}
            </strong>
          </div>
          <div className="row">
            <span
              className={`tag ${secondsLeft < 60 ? 'tag-danger' : 'tag-saffron'}`}
              style={{ fontSize: '0.9rem', padding: '6px 12px' }}
            >
              <Clock size={14} /> {formatTimer(secondsLeft)}
            </span>
            <button id="btn-submit-test" className="btn btn-primary btn-sm" onClick={finishTest}>
              {t.submitTest}
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1fr) 240px' }}>
          <div className="surface stack-md">
            <div className="row-between">
              <div className="row-wrap" style={{ gap: 6 }}>
                <span className="tag">{q.subject}</span>
                <span className="tag">{q.topic}</span>
                <span className="tag">{q.difficulty}</span>
              </div>
              <button
                className={`btn btn-sm ${marked[q.id] ? 'btn-saffron' : 'btn-ghost'}`}
                onClick={() => setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              >
                <Flag size={14} /> {marked[q.id] ? 'Marked' : 'Review'}
              </button>
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', lineHeight: 1.45 }}>
              {q.question}
            </h3>

            <div className="stack-sm">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  id={`opt-${idx}`}
                  className={`option-btn ${selectedOpt === idx ? 'selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                >
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            <div className="row-between" style={{ paddingTop: 8 }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                Previous
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setAnswers((prev) => {
                    const copy = { ...prev };
                    delete copy[q.id];
                    return copy;
                  })
                }
              >
                Clear Choice
              </button>
              {currentIdx < activeQuestions.length - 1 ? (
                <button className="btn btn-primary btn-sm" onClick={() => setCurrentIdx((i) => i + 1)}>
                  Next Question
                </button>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={finishTest}>
                  {t.submitTest}
                </button>
              )}
            </div>
          </div>

          <aside className="surface stack-md" style={{ alignSelf: 'start' }}>
            <h3>Question Palette</h3>
            <div className="palette-grid">
              {activeQuestions.map((item, idx) => {
                const isAns = answers[item.id] !== undefined;
                const isMark = Boolean(marked[item.id]);
                return (
                  <button
                    key={item.id}
                    className={`palette-num ${isMark ? 'review' : isAns ? 'answered' : ''} ${idx === currentIdx ? 'current' : ''}`}
                    onClick={() => setCurrentIdx(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="stack-sm" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <span>Answered: {Object.keys(answers).length} / {activeQuestions.length}</span>
              <span>Marked for review: {Object.values(marked).filter(Boolean).length}</span>
              <span>Marking: +4 / {negativeMarking ? '−1' : '0'}</span>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (stage === 'result' && lastAttempt) {
    const pct = Math.max(0, Math.round((lastAttempt.correct / Math.max(1, lastAttempt.totalQuestions)) * 100));
    const weakEntries = activeQuestions
      .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
      .map((q) => ({ topic: q.topic, subject: q.subject }));

    return (
      <div className="stack-lg">
        <div className="surface stack-md">
          <div className="row-between">
            <div>
              <span className="tag tag-green">{course.name} • Completed</span>
              <h1 style={{ marginTop: 8 }}>Score: {lastAttempt.score} / {lastAttempt.maxScore} ({pct}%)</h1>
            </div>
            <button className="btn btn-primary" onClick={() => setStage('setup')}>
              <RotateCcw size={16} /> New Mock Test
            </button>
          </div>

          <div className="grid-4">
            <div className="surface-subtle">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Correct</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--brand-text)' }}>{lastAttempt.correct}</div>
            </div>
            <div className="surface-subtle">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Wrong</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-danger)' }}>{lastAttempt.wrong}</div>
            </div>
            <div className="surface-subtle">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Skipped</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{lastAttempt.skipped}</div>
            </div>
            <div className="surface-subtle">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Time Taken</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{formatTimer(lastAttempt.durationSec)}</div>
            </div>
          </div>

          <div className="row-wrap">
            {weakEntries.length > 0 && (
              <button
                className="btn btn-saffron btn-sm"
                onClick={() => onAddRevisionTopics(weakEntries)}
              >
                <Bell size={15} /> Add {lastAttempt.weakTopics.length} Weak Topic(s) to Revision Alerts
              </button>
            )}
            <button
              className="btn btn-soft btn-sm"
              onClick={() =>
                onShareScoreToGroup(
                  `📊 Mock Test Update (${course.shortName} - ${lastAttempt.subject}): Scored ${lastAttempt.score}/${lastAttempt.maxScore} (${pct}% accuracy, ${lastAttempt.correct}/${lastAttempt.totalQuestions} correct) in ${formatTimer(lastAttempt.durationSec)}!`
                )
              }
            >
              <Share2 size={15} /> Share Score to Study Group
            </button>
          </div>
        </div>

        <div className="stack-md">
          <h2>Detailed Solutions ({useHindiExplanation ? 'Hindi / Hinglish' : 'English'})</h2>
          {activeQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="surface stack-sm">
                <div className="row-between">
                  <div className="row" style={{ gap: 8 }}>
                    {chosen === undefined ? (
                      <span className="tag">Skipped</span>
                    ) : isCorrect ? (
                      <span className="tag tag-green"><CheckCircle2 size={13} /> Correct</span>
                    ) : (
                      <span className="tag tag-danger"><XCircle size={13} /> Wrong</span>
                    )}
                    <span className="tag">{q.topic}</span>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => onAskGeminiAbout(q.topic)}>
                    <Sparkles size={13} /> Ask Gemini
                  </button>
                </div>
                <p style={{ fontWeight: 600 }}>Q{idx + 1}. {q.question}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--brand-text)' }}>
                  <strong>Correct Answer:</strong> {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}
                </p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {useHindiExplanation ? q.explanationHi : q.explanationEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.testsTitle}</h1>
        <p className="page-subtitle">{t.testsSub}</p>
      </div>

      <div className="surface stack-md">
        <div className="row-between">
          <div>
            <span className="tag tag-green">Active Course: {course.name}</span>
            <h2 style={{ marginTop: 8 }}>Configure Your Mock Test</h2>
          </div>
          <ClipboardCheck size={24} style={{ color: 'var(--brand-text)' }} />
        </div>

        <div className="grid-3">
          <div>
            <label className="field-label" htmlFor="test-subject">Subject</label>
            <select
              id="test-subject"
              className="select"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="All">All {course.shortName} Subjects</option>
              {availableSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="test-count">Number of Questions</label>
            <select
              id="test-count"
              className="select"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
            >
              <option value={5}>5 Questions (Quick Drill)</option>
              <option value={8}>8 Questions (Standard)</option>
              <option value={12}>12 Questions (Full Practice)</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="test-mins">Timer (Minutes)</label>
            <select
              id="test-mins"
              className="select"
              value={minutesLimit}
              onChange={(e) => setMinutesLimit(Number(e.target.value))}
            >
              <option value={5}>5 minutes</option>
              <option value={8}>8 minutes</option>
              <option value={15}>15 minutes</option>
              <option value={25}>25 minutes</option>
            </select>
          </div>
        </div>

        <label className="row" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={negativeMarking}
            onChange={(e) => setNegativeMarking(e.target.checked)}
          />
          <span>Enable exam-style negative marking (+4 correct / −1 wrong)</span>
        </label>

        <div>
          <button id="btn-start-mock" className="btn btn-primary" onClick={startTest}>
            <ClipboardCheck size={17} /> {t.startTestBtn}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="surface stack-md">
          <h2>Recent Attempt History</h2>
          <div className="stack-sm">
            {history.slice(0, 5).map((att) => (
              <div
                key={att.id}
                className="row-between"
                style={{ padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    {COURSE_MAP[att.courseId].shortName} — {att.subject}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(att.date).toLocaleDateString()} • {att.correct}/{att.totalQuestions} correct • {formatTimer(att.durationSec)}
                  </div>
                </div>
                <span className="tag tag-green">{att.score} / {att.maxScore}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="surface stack-md">
        <div className="row-between">
          <div>
            <h2>All Exam Mock Test Tracks ({EXTENDED_COURSES.length}+)</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Tap any exam or course below to launch a tailored timed drill right away.
            </p>
          </div>
          <span className="tag tag-green">{EXTENDED_COURSES.length}+ Tests</span>
        </div>
        <div className="chip-row" style={{ maxHeight: 240, overflowY: 'auto', paddingBottom: 4 }}>
          {EXTENDED_COURSES.map((ec) => (
            <button
              key={ec.id}
              className="chip"
              title={`${ec.category} — Start ${ec.name} Mock Test`}
              onClick={() => {
                setSelectedSubject('All');
                startTest();
              }}
            >
              {ec.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
