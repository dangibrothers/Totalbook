import type { CourseId, LanguageCode } from '../types';
import { COURSE_MAP } from '../data/courses';

export function buildGeminiStudyPrompt(
  courseId: CourseId,
  topic: string,
  language: LanguageCode,
  mode: 'explain' | 'quiz' | 'plan' | 'summary'
): string {
  const course = COURSE_MAP[courseId].name;
  const langLabel =
    language === 'hi'
      ? 'simple Hindi (Devanagari)'
      : language === 'hg'
        ? 'easy Hinglish'
        : language === 'bn'
          ? 'Bengali'
          : language === 'mr'
            ? 'Marathi'
            : language === 'ta'
              ? 'Tamil'
              : language === 'te'
                ? 'Telugu'
                : language === 'gu'
                  ? 'Gujarati'
                  : 'clear, simple English';

  const cleanTopic = topic.trim() || COURSE_MAP[courseId].subjects[0];

  if (mode === 'quiz') {
    return `You are my strict ${course} tutor. Create 5 exam-level MCQs on "${cleanTopic}" in ${langLabel}. Do NOT show answers immediately—list all 5 questions first, then give an Answer Key with 1-line explanations at the bottom.`;
  }
  if (mode === 'plan') {
    return `Build a realistic 7-day revision timetable for ${course} focusing on "${cleanTopic}" in ${langLabel}. Include daily study hours, NCERT/free book chapters, active recall breaks, and a mock test slot.`;
  }
  if (mode === 'summary') {
    return `Summarize "${cleanTopic}" for ${course} exam revision in ${langLabel}. Give: (1) 5 core concepts, (2) must-remember formulas/articles/dates, (3) 3 common mistakes students make, and (4) 2 quick memory tricks.`;
  }
  return `Teach me "${cleanTopic}" step-by-step for ${course} in ${langLabel}. Use real-life Indian examples, highlight key formulas/terms, and end with 2 quick check-yourself questions.`;
}

interface KnowledgeEntry {
  keywords: string[];
  title: string;
  bodyEn: string;
  bodyHi: string;
}

const OFFLINE_KB: KnowledgeEntry[] = [
  {
    keywords: ['ohm', 'electricity', 'voltage', 'current', 'resistance', 'circuit'],
    title: 'Ohm’s Law & Electricity',
    bodyEn:
      '• Formula: V = I × R (Voltage = Current × Resistance)\n• Series circuit: R_eq = R₁ + R₂ + R₃ (Current same)\n• Parallel circuit: 1/R_eq = 1/R₁ + 1/R₂ (Voltage same)\n• Power: P = VI = I²R = V²/R | Heat: H = I²Rt\n\nQuick tip: 1 kWh = 3.6 × 10⁶ Joules.',
    bodyHi:
      '• Formula: V = I × R (Voltage = Current × Resistance)\n• Series mein: R_eq = R₁ + R₂ + R₃ (Current same rehta hai)\n• Parallel mein: 1/R_eq = 1/R₁ + 1/R₂ (Voltage same rehta hai)\n• Power: P = VI = I²R = V²/R | Heat: H = I²Rt\n\nTrick: 1 unit (kWh) = 3.6 × 10⁶ Joules yaad rakhein.',
  },
  {
    keywords: ['polity', 'article', 'constitution', 'fundamental', 'amendment', 'upsc', 'rights'],
    title: 'Indian Constitution — High-Yield Articles',
    bodyEn:
      '• Part III (Art 12–35): Fundamental Rights\n• Art 14: Equality before law | Art 17: Abolition of untouchability\n• Art 19: Six freedoms | Art 21: Life & personal liberty | Art 21A: Free education (6–14 yrs)\n• Art 32: Constitutional Remedies (5 Writs — “Heart & Soul”)\n• Key Amendments: 42nd (1976, Mini-Constitution), 44th (1978, Property→300A), 73rd/74th (Panchayat/Urban).',
    bodyHi:
      '• Part III (Art 12–35): Fundamental Rights (Mool Adhikar)\n• Art 14: Equality | Art 17: Untouchability end | Art 21: Life & Liberty | Art 21A: Education (6–14 yrs)\n• Art 32: Constitutional Remedies (Dr. Ambedkar ne "Heart & Soul" kaha)\n• Must-know Amendments: 42nd (1976), 44th (1978 — Property → 300A), 73rd (Panchayat), 101st (GST).',
  },
  {
    keywords: ['dna', 'cell', 'mitochondria', 'ribosome', 'biology', 'neet', 'genetics', 'mendel'],
    title: 'Cell Biology & Genetics Snapshot',
    bodyEn:
      '• Prokaryotes: No nuclear membrane, 70S ribosomes.\n• Eukaryotes: Membrane-bound organelles, 80S ribosomes (70S inside mitochondria/chloroplasts).\n• Mendel Ratios: Monohybrid F₂ = 3:1 (phenotypic), 1:2:1 (genotypic); Dihybrid = 9:3:3:1.\n• DNA replication is semiconservative (Meselson & Stahl, ¹⁵N).',
    bodyHi:
      '• Prokaryotes: Bina nuclear membrane, 70S ribosomes.\n• Eukaryotes: 80S ribosomes cytoplasm mein, aur 70S mitochondria/chloroplast ke andar!\n• Mendel ratio: Monohybrid 3:1 (pheno) / 1:2:1 (geno); Dihybrid 9:3:3:1.\n• DNA replication semiconservative hota hai (Meselson & Stahl ne prove kiya).',
  },
  {
    keywords: ['percentage', 'ratio', 'profit', 'loss', 'ci', 'si', 'interest', 'ssc', 'quant', 'maths'],
    title: 'Speed Maths & Quant Shortcuts',
    bodyEn:
      '• Key Fractions: 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 1/12 = 8.33%.\n• Successive % change: a + b + (ab/100)%.\n• CI − SI (2 years): P × (r/100)².\n• Price rises by +1/n → cut consumption by 1/(n+1) for constant spend.',
    bodyHi:
      '• Must-remember fractions: 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%.\n• Successive % change: a + b + (ab/100)%.\n• 2 saal ke liye CI − SI = P × (r/100)².\n• Agar daam 25% (1/4) badhe, to kharch same rakhne ke liye khapat 20% (1/5) kam karein.',
  },
  {
    keywords: ['python', 'dsa', 'javascript', 'coding', 'code', 'algorithm', 'hash', 'stack', 'queue', 'array'],
    title: 'Coding & DSA Quick Reference',
    bodyEn:
      '• Hash Map / Python dict: O(1) average lookup/insert.\n• Stack = LIFO (DFS, brackets matching, undo).\n• Queue = FIFO (BFS, task scheduling).\n• Binary Search: O(log n) — requires sorted input!\n• Two-pointer & Sliding Window handle most subarray/substring interview problems in O(n).',
    bodyHi:
      '• Python dict / Hash Map: average O(1) lookup!\n• Stack = LIFO (bracket matching, DFS) | Queue = FIFO (BFS).\n• Binary Search: O(log n) — sirf sorted array par!\n• Interview tip: Subarray questions mein hamesha Two-Pointer ya Sliding Window pehle socho.',
  },
  {
    keywords: ['plan', 'timetable', 'routine', 'focus', 'schedule', 'revision', 'strategy', 'study'],
    title: 'High-Retention Daily Study Blueprint',
    bodyEn:
      '• Block 1 (90 min): Hardest new concept + neat handwritten notes.\n• Break (15 min): Walk, water, NO reels/scrolling.\n• Block 2 (60 min): Solve 20–30 MCQs / numericals on Block 1.\n• Block 3 (45 min): Active Recall — close book and write everything you remember.\n• Night (20 min): Revise Day-1, Day-3, and Day-7 topics using Revision Alerts.',
    bodyHi:
      '• Slot 1 (90 min): Sabse mushkil naya chapter + short notes.\n• Break (15 min): Paani piyo, walk karo — reels bilkul nahi!\n• Slot 2 (60 min): Usi topic ke 20–30 MCQs ya Mock Test do.\n• Slot 3 (45 min): Kitaab band karke bina dekhe formulas/points likho (Active Recall).\n• Raat (20 min): TotalBook Revision Alerts se 1-din, 3-din, 7-din purana revise karo.',
  },
  {
    keywords: ['newton', 'force', 'momentum', 'energy', 'work', 'torque', 'rotation', 'jee', 'physics'],
    title: 'Mechanics & Rotation Essentials',
    bodyEn:
      '• F = dp/dt = ma | Impulse J = Δp.\n• Work-Energy Theorem: W_net = ΔK = ½m(v² − u²).\n• Relation: K = p² / (2m) (doubling momentum → 4× KE).\n• Moment of Inertia: Ring = MR², Disc = ½MR², Solid Sphere = ⅖MR², Hollow Sphere = ⅔MR².',
    bodyHi:
      '• F = dp/dt = ma | Impulse J = Δp.\n• K = p² / (2m) — momentum double hone par Kinetic Energy 4× ho jaati hai!\n• Moment of Inertia: Ring = MR², Disc = ½MR², Solid Sphere = ⅖MR², Hollow Sphere = ⅔MR².',
  },
];

export function generateOfflineTutorReply(
  query: string,
  courseId: CourseId,
  language: LanguageCode
): { text: string; suggestedPrompt: string } {
  const lower = query.toLowerCase();
  const useHindiTone = language === 'hi' || language === 'hg';
  const course = COURSE_MAP[courseId].name;

  const match = OFFLINE_KB.find((entry) => entry.keywords.some((kw) => lower.includes(kw)));
  if (match) {
    return {
      text: `${match.title} (${course})\n\n${useHindiTone ? match.bodyHi : match.bodyEn}\n\nWant deeper custom examples or step-by-step practice? Tap "Open Gemini in Browser" — your tailored prompt is ready!`,
      suggestedPrompt: buildGeminiStudyPrompt(courseId, query, language, 'explain'),
    };
  }

  return {
    text: useHindiTone
      ? `Bahut badhiya sawaal hai ("${query}")!\n\nOffline Quick Study Guide (${course}):\n1. Pehle core definition ko 2 simple lines mein likho.\n2. Usse juda 1 formula / date / Article / example alag box mein note karo.\n3. Mock Tests tab se us subject ka quick quiz do.\n4. Weak lage to Revision Alerts mein 3-day reminder daal do.\n\nDetailed AI explanation bina kisi API key ke chahiye? Niche "Open Gemini in Browser" button dabao — aapka exact prompt auto-copy ho jayega!`
      : `Great study question on "${query}" (${course}).\n\nOffline Study Framework:\n1. Break the topic into 3 core ideas and write them in your own words.\n2. Memorize the key formula, article, date, or exception separately.\n3. Test yourself immediately in the Mock Tests tab and save weak topics to Revision Alerts.\n\nFor a full interactive AI breakdown without an API key, click "Open Gemini in Browser" below — your tailored prompt will be copied automatically!`,
    suggestedPrompt: buildGeminiStudyPrompt(courseId, query, language, 'explain'),
  };
}

export function summarizeNotesLocally(text: string): { bullets: string[]; flashcards: { q: string; a: string }[] } {
  const sentences = text
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 18);

  const bullets = sentences.slice(0, 6);
  const flashcards = sentences.slice(0, 5).map((s, idx) => {
    const parts = s.split(/[:=→–—-]/);
    if (parts.length >= 2 && parts[0].trim().length > 2 && parts[1].trim().length > 2) {
      return {
        q: `Explain / Define: ${parts[0].trim()}`,
        a: parts.slice(1).join(' ').trim(),
      };
    }
    const words = s.split(' ');
    const lead = words.slice(0, Math.min(5, words.length)).join(' ');
    return {
      q: `Key Point #${idx + 1}: Complete the note starting with "${lead}..."`,
      a: s,
    };
  });

  return { bullets, flashcards };
}
