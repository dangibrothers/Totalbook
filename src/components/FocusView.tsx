import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Volume2,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { FocusTask, StudyStats } from '../types';
import type { UIStrings } from '../data/translations';
import { AmbientSoundEngine, playSoftChime, type AmbientKind } from '../utils/notifications';

interface FocusViewProps {
  t: UIStrings;
  stats: StudyStats;
  dailyGoalMinutes: number;
  tasks: FocusTask[];
  onSaveTasks: (tasks: FocusTask[]) => void;
  onLogMinutes: (mins: number) => void;
  onNotify: (title: string, body: string) => void;
}

const PRESETS = [
  { id: 'pomodoro', label: '25m Focus', mins: 25 },
  { id: 'deep', label: '50m Deep', mins: 50 },
  { id: 'sprint', label: '90m Sprint', mins: 90 },
  { id: 'break', label: '5m Break', mins: 5 },
];

export function FocusView({
  t,
  stats,
  dailyGoalMinutes,
  tasks,
  onSaveTasks,
  onLogMinutes,
  onNotify,
}: FocusViewProps) {
  const [presetMins, setPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [ambient, setAmbient] = useState<AmbientKind>('none');
  const [tabSwitches, setTabSwitches] = useState(0);
  const [newTask, setNewTask] = useState('');

  const audioRef = useRef<AmbientSoundEngine | null>(null);

  useEffect(() => {
    audioRef.current = new AmbientSoundEngine();
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (running) {
      audioRef.current?.start(ambient, 0.22);
    } else {
      audioRef.current?.stop();
    }
  }, [running, ambient]);

  // Countdown tick
  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      playSoftChime();
      onLogMinutes(presetMins);
      onNotify('Focus Session Complete!', `Great discipline! Logged +${presetMins} minutes toward your daily target.`);
      setSecondsLeft(presetMins * 60);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [running, secondsLeft, presetMins, onLogMinutes, onNotify]);

  // Tab switch distraction counter
  useEffect(() => {
    if (!running) return;
    const onVis = () => {
      if (document.hidden) {
        setTabSwitches((c) => c + 1);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [running]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMins(mins);
    setSecondsLeft(mins * 60);
    setTabSwitches(0);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(presetMins * 60);
  };

  const totalSec = presetMins * 60;
  const pct = Math.min(100, Math.max(0, ((totalSec - secondsLeft) / totalSec) * 100));
  const r = 114;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (pct / 100) * circumference;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const dailyPct = Math.min(100, Math.round((stats.todayFocusMinutes / Math.max(1, dailyGoalMinutes)) * 100));

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onSaveTasks([...tasks, { id: 'tk-' + Date.now(), text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const timerRing = (
    <div className="focus-ring-wrap">
      <svg width="268" height="268" viewBox="0 0 268 268" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="134" cy="134" r={r} fill="none" stroke="var(--bg-subtle)" strokeWidth="10" />
        <circle
          cx="134"
          cy="134"
          r={r}
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.5s linear' }}
        />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div className="focus-ring-time">{timeText}</div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6 }}>
          {running ? 'Deep focus active' : 'Ready when you are'}
        </div>
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="focus-fullscreen">
        <span className="tag tag-green">Distraction-Free Study Mode</span>
        {timerRing}
        <div className="row-wrap" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? 'Pause' : 'Start Focus'}
          </button>
          <button className="btn btn-secondary" onClick={resetTimer}>
            <RotateCcw size={17} /> Reset
          </button>
          <button className="btn btn-ghost" onClick={() => setFullscreen(false)}>
            <Minimize2 size={17} /> Exit Fullscreen
          </button>
        </div>
        {tabSwitches > 0 && (
          <div className="tag tag-saffron">
            <AlertTriangle size={14} /> Left tab {tabSwitches} time(s) during this session
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.focusTitle}</h1>
        <p className="page-subtitle">{t.focusSub}</p>
      </div>

      <div className="grid-2">
        <div className="surface stack-md" style={{ textAlign: 'center' }}>
          <div className="chip-row" style={{ justifyContent: 'center' }}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                className={`chip ${presetMins === p.mins ? 'active' : ''}`}
                onClick={() => selectPreset(p.mins)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {timerRing}

          <div className="row-wrap" style={{ justifyContent: 'center' }}>
            <button id="btn-focus-toggle" className="btn btn-primary" onClick={() => setRunning((v) => !v)}>
              {running ? <Pause size={17} /> : <Play size={17} />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button className="btn btn-secondary" onClick={resetTimer}>
              <RotateCcw size={16} /> Reset
            </button>
            <button className="btn btn-soft" onClick={() => setFullscreen(true)}>
              <Maximize2 size={16} /> Fullscreen
            </button>
          </div>

          <div className="row-wrap" style={{ justifyContent: 'center', fontSize: '0.84rem', gap: 6 }}>
            <Volume2 size={16} style={{ color: 'var(--text-muted)' }} />
            {([
              ['none', 'Silent'],
              ['rain', 'Rain'],
              ['brown', 'Brown'],
              ['hum', 'Calm Tone'],
            ] as [AmbientKind, string][]).map(([k, lbl]) => (
              <button
                key={k}
                className={`chip ${ambient === k ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.79rem' }}
                onClick={() => setAmbient(k)}
              >
                {lbl}
              </button>
            ))}
          </div>

          {tabSwitches > 0 && (
            <div className="tag tag-saffron" style={{ alignSelf: 'center' }}>
              <AlertTriangle size={14} /> Tab switched {tabSwitches} time(s) — stay focused!
            </div>
          )}
        </div>

        <div className="stack-md">
          <div className="surface stack-sm">
            <div className="row-between">
              <h3>Today’s Focus Target</h3>
              <span className="tag tag-green">{dailyPct}%</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {stats.todayFocusMinutes} / {dailyGoalMinutes} min completed today • Total: {stats.totalFocusMinutes} min
            </p>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${dailyPct}%` }} />
            </div>
            <div style={{ marginTop: 6 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onLogMinutes(15);
                  onNotify('Logged +15 min', 'Manual study block added to your daily target.');
                }}
              >
                + Log 15 min offline study
              </button>
            </div>
          </div>

          <div className="surface stack-md">
            <h3>Session Study Checklist</h3>
            <form className="row" onSubmit={addTask}>
              <input
                className="input"
                placeholder="e.g. Finish NCERT Ch 2 notes..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <button className="btn btn-primary btn-sm" type="submit">
                <Plus size={16} /> Add
              </button>
            </form>
            <div className="stack-sm">
              {tasks.length === 0 ? (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>No tasks yet. Add what you want to finish right now!</p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className="row-between"
                    style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-subtle)' }}
                  >
                    <button
                      onClick={() =>
                        onSaveTasks(tasks.map((tItem) => (tItem.id === task.id ? { ...tItem, done: !tItem.done } : tItem)))
                      }
                      className="row"
                      style={{ border: 'none', background: 'transparent', textAlign: 'left', flex: 1, gap: 8 }}
                    >
                      <CheckCircle2
                        size={17}
                        style={{ color: task.done ? 'var(--brand-text)' : 'var(--text-muted)', flexShrink: 0 }}
                      />
                      <span
                        style={{
                          fontSize: '0.9rem',
                          textDecoration: task.done ? 'line-through' : 'none',
                          color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
                        }}
                      >
                        {task.text}
                      </span>
                    </button>
                    <button
                      className="btn-icon"
                      aria-label="Delete task"
                      onClick={() => onSaveTasks(tasks.filter((tItem) => tItem.id !== task.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
