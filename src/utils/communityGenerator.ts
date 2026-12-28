import type {
  CourseId,
  MockReel,
  PostComment,
  SocialPost,
  StoryItem,
  TeacherProfile,
} from '../types';
import { BOOKS } from '../data/books';
import { SEED_TEACHERS } from '../data/socialSeed';

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Rohan', 'Karan', 'Vikash', 'Saurabh', 'Deepak', 'Rahul', 'Amit', 'Sumit', 'Ankit', 'Nikhil',
  'Harsh', 'Yash', 'Manish', 'Prashant', 'Gaurav', 'Tushar', 'Kartik', 'Siddharth', 'Raghav', 'Dev',
  'Ananya', 'Diya', 'Priya', 'Sneha', 'Kavya', 'Pooja', 'Neha', 'Riya', 'Aarti', 'Simran',
  'Kriti', 'Tanvi', 'Shreya', 'Megha', 'Nandini', 'Muskan', 'Khushi', 'Divya', 'Aditi', 'Sakshi',
  'Swati', 'Payal', 'Jyoti', 'Rekha', 'Sonal', 'Pallavi', 'Bhavna', 'Ishita', 'Aisha', 'Zoya',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Dangi', 'Yadav', 'Patel', 'Singh', 'Gupta', 'Kumar', 'Mishra', 'Tiwari',
  'Joshi', 'Kulkarni', 'Nair', 'Reddy', 'Rathore', 'Chauhan', 'Rajput', 'Pandey', 'Dubey', 'Sahu',
  'Mehta', 'Shah', 'Desai', 'Bansal', 'Agarwal', 'Garg', 'Jain', 'Thakur', 'Choudhary', 'Sinha',
];

const CITIES = [
  'Delhi', 'Jaipur', 'Indore', 'Bhopal', 'Lucknow', 'Patna', 'Kota', 'Pune', 'Mumbai', 'Bengaluru',
  'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Chandigarh', 'Kanpur', 'Varanasi', 'Nagpur', 'Surat', 'Ranchi',
];

const COURSES_LIST: CourseId[] = [
  'class-10', 'class-12', 'jee', 'neet', 'upsc', 'ssc', 'banking', 'coding', 'commerce', 'general',
];

const COURSE_LABELS: Record<CourseId, { subj: string; qual: string }> = {
  'class-10': { subj: 'Science', qual: 'Class 10 Board Student' },
  'class-12': { subj: 'Physics', qual: 'Class 12 PCM/PCB Student' },
  jee: { subj: 'Physics', qual: 'JEE 2027 Aspirant' },
  neet: { subj: 'Biology', qual: 'NEET UG Aspirant' },
  upsc: { subj: 'Polity', qual: 'UPSC CSE Aspirant' },
  ssc: { subj: 'Quantitative Aptitude', qual: 'SSC CGL / RRB Aspirant' },
  banking: { subj: 'Reasoning', qual: 'IBPS / SBI Aspirant' },
  coding: { subj: 'Python', qual: 'B.Tech CS • Coder' },
  commerce: { subj: 'Economics', qual: 'B.Com / CA Foundation' },
  general: { subj: 'General Study', qual: 'Lifelong Learner' },
};

const AVATAR_COLORS = [
  '#0f5c41', '#0369a1', '#b45309', '#be123c', '#0f766e', '#7c2d12', '#1d4ed8', '#4b3a26', '#15803d', '#9a3412',
];

const TEACHER_DPS = [
  './assets/dp-ankit.jpg',
  './assets/dp-meera.jpg',
  './assets/dp-arjun.jpg',
  './assets/dp-neha.jpg',
  './assets/dp-rohit.jpg',
  './assets/dp-kavya.jpg',
];

const POST_PHOTOS = [
  './assets/post-notes.jpg',
  './assets/post-campus.jpg',
  './assets/post-coding.jpg',
  './assets/hero-library.jpg',
];

const STUDY_TOPICS = [
  'Ohm’s Law & Parallel Circuits', 'Chemical Reactions & Balancing', 'Quadratic Equations Shortcuts',
  'Trigonometric Identities Cheat Sheet', 'Newton’s Laws & Friction Tricks', 'Work-Energy Theorem PYQs',
  'Rotational Dynamics Formulas', 'Atomic Structure Quantum Numbers', 'Cell Biology: 70S vs 80S Ribosomes',
  'Mendelian Genetics Ratios', 'Human Heart & SA Node Notes', 'DNA Replication Semiconservative',
  'Fundamental Rights (Art 12–35)', '42nd & 44th Constitutional Amendments', 'Modern History 1857–1947 Timeline',
  'Indian Rivers & Geography Map', 'RBI Repo, CRR & SLR Explained', 'Percentage to Fraction Speed Table',
  'CI vs SI 2-Year Magic Formula', 'Number Series Reasoning Patterns', 'Python Dict O(1) Hash Map Guide',
  'Two-Pointer & Sliding Window DSA', 'JavaScript Promises & Async/Await', 'Accounting Equation Basics',
  'Reading Comprehension Elimination Hack', 'Time Management for 3-Hour Exams', 'Active Recall vs Re-Reading',
  'Pomodoro 50/10 Deep Study Routine', 'Last 30 Days Board Exam Strategy', 'ISRO & DRDO Exam Prep Guide',
];

const COMMENT_TEMPLATES = [
  'Bahut mast explanation hai! Direct save kar liya.',
  'Aaj hi ye chapter revise kiya tha, helpful post!',
  'Thanks for sharing — mera mock score improve hua!',
  'Super crisp notes! Can you share PDF too?',
  'Great trick, saves 20+ seconds in exam.',
  'Same topic mera weak tha, ab clear ho gaya!',
  'Full focus streak chal rahi hai bhai, keep going!',
  'Solved in 10 seconds using this formula.',
  'Legend post! Sharing in our study group.',
  'Awesome tip, bookmarking for night revision.',
];

const STORY_QUOTES = [
  'Consistency beats intensity: 2 hours daily > 12 hours once a week!',
  'Quick Quiz: Which Article is called “Heart & Soul” of Constitution? (Art 32)',
  'Formula Check: 1 kWh = 3.6 × 10⁶ Joules — don’t forget in Boards!',
  'Hit a 14-day study streak in Focus Mode today. Your turn!',
  'Speed Maths: Price +25% → Cut consumption by 20% for same spend!',
  'Coding Tip: Use Python set/dict for O(1) membership lookup!',
  'NEET Reminder: Ribosome is non-membrane-bound in BOTH cell types.',
  'Morning Revision Rule: Review Day-1, Day-3 & Day-7 notes first.',
  'Exam Alert: Check SSC, UPSC, RRB & NCS official portals inside Jobs tab!',
  'Just converted 12 handwritten pages to crisp PDF in TotalBook!',
];

const REEL_TEMPLATES: { q: string; opts: [string, string, string, string]; ans: number; expEn: string; expHi: string; subj: string; cid: CourseId }[] = [
  { q: 'SI unit of Electric Resistance is:', opts: ['Volt', 'Ampere', 'Ohm', 'Watt'], ans: 2, expEn: 'Resistance is measured in Ohms (Ω).', expHi: 'Resistance ki SI unit Ohm (Ω) hoti hai!', subj: 'Science', cid: 'class-10' },
  { q: 'Which Amendment added “Socialist” & “Secular” to the Preamble?', opts: ['24th', '42nd', '44th', '73rd'], ans: 1, expEn: '42nd Amendment Act (1976) added Socialist, Secular, and Integrity.', expHi: '42nd Amendment (1976) ne Socialist, Secular aur Integrity joda!', subj: 'Polity', cid: 'upsc' },
  { q: 'Powerhouse of the eukaryotic cell is:', opts: ['Golgi body', 'Mitochondria', 'Lysosome', 'Vacuole'], ans: 1, expEn: 'Mitochondria generates ATP via cellular respiration.', expHi: 'Mitochondria ATP banata hai — isse powerhouse kehte hain!', subj: 'Biology', cid: 'neet' },
  { q: 'What is 1/8 expressed as a percentage?', opts: ['11.11%', '12.5%', '14.28%', '16.67%'], ans: 1, expEn: '1/8 × 100 = 12.5%. Essential SSC shortcut!', expHi: '1/8 = 12.5% hota hai — SSC/Bank mein direct kaam aata hai!', subj: 'Quantitative Aptitude', cid: 'ssc' },
  { q: 'Which data structure uses FIFO (First In, First Out)?', opts: ['Stack', 'Queue', 'Tree', 'Graph'], ans: 1, expEn: 'A Queue removes the oldest added item first (FIFO).', expHi: 'Queue FIFO rule follow karta hai!', subj: 'DSA', cid: 'coding' },
  { q: 'Value of sin²θ + cos²θ is always:', opts: ['0', '1', '2', 'tan θ'], ans: 1, expEn: 'Fundamental Pythagorean trig identity equals 1.', expHi: 'Trigonometric identity se sin²θ + cos²θ hamesha 1 hota hai!', subj: 'Mathematics', cid: 'class-10' },
  { q: 'Longest west-flowing river of peninsular India is:', opts: ['Tapi', 'Narmada', 'Mahi', 'Sabarmati'], ans: 1, expEn: 'Narmada flows ~1,312 km westward into the Arabian Sea.', expHi: 'Narmada sabse lambi west-flowing peninsular river hai!', subj: 'Geography', cid: 'upsc' },
  { q: 'When RBI raises Repo Rate, borrowing becomes:', opts: ['Cheaper', 'Free', 'Costlier', 'Unchanged'], ans: 2, expEn: 'Higher Repo Rate increases interest rates and slows inflation.', expHi: 'Repo Rate badhne se loans mehnge ho jaate hain aur inflation rukta hai!', subj: 'Economics', cid: 'banking' },
  { q: 'Time complexity of Binary Search on a sorted array:', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], ans: 1, expEn: 'Each step halves the search space → O(log n).', expHi: 'Har step mein array aadha hota hai, isliye O(log n)!', subj: 'DSA', cid: 'coding' },
  { q: 'Discriminant D = b² − 4ac = 0 means quadratic roots are:', opts: ['Imaginary', 'Real & Equal', 'Distinct', 'Zero'], ans: 1, expEn: 'Zero discriminant yields two equal real roots (−b/2a).', expHi: 'D = 0 hone par dono roots real aur equal hote hain!', subj: 'Mathematics', cid: 'jee' },
];

export const TOTAL_COMMUNITY_USERS = 600;
export const TOTAL_GENERATED_POSTS = 10000;
export const TOTAL_GENERATED_REELS = 210;

// Deterministic fast hash
function pseudo(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

let cachedUsers: TeacherProfile[] | null = null;

export function getCommunityUsers(): TeacherProfile[] {
  if (cachedUsers) return cachedUsers;
  const list: TeacherProfile[] = [...SEED_TEACHERS];
  for (let i = list.length; i < TOTAL_COMMUNITY_USERS; i += 1) {
    const fn = FIRST_NAMES[i % FIRST_NAMES.length];
    const ln = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
    const city = CITIES[i % CITIES.length];
    const cid = COURSES_LIST[i % COURSES_LIST.length];
    const isTeacher = i % 11 === 0;
    const info = COURSE_LABELS[cid];
    list.push({
      id: `bot-u-${i}`,
      name: isTeacher ? `${fn} ${ln} Sir` : `${fn} ${ln}`,
      handle: `@${fn.toLowerCase()}.${ln.toLowerCase()}${i}`,
      email: `${fn.toLowerCase()}${i}@community.totalbook.local`,
      subject: info.subj,
      qualification: isTeacher ? `${info.subj} Mentor • ${city}` : `${info.qual} • ${city}`,
      bio: isTeacher
        ? `Teaching ${info.subj} with daily tricks, quizzes & notes.`
        : `Preparing for ${cid.toUpperCase()} from ${city}. Let’s revise daily!`,
      avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
      photoUrl: isTeacher ? TEACHER_DPS[i % TEACHER_DPS.length] : undefined,
      verified: isTeacher,
      followers: Math.floor(40 + pseudo(i + 7) * 4800),
      courses: [cid],
    });
  }
  cachedUsers = list;
  return list;
}

export function getLeaderboardUsers(): { user: TeacherProfile; xp: number; streak: number; tests: number; rank: number }[] {
  const users = getCommunityUsers();
  const top = users.slice(0, 60).map((u, idx) => ({
    user: u,
    xp: Math.round(9800 - idx * 120 + pseudo(idx * 3) * 90),
    streak: Math.max(3, Math.round(45 - idx * 0.6 + pseudo(idx + 5) * 6)),
    tests: Math.max(4, Math.round(120 - idx * 1.4)),
    rank: idx + 1,
  }));
  return top.sort((a, b) => b.xp - a.xp).map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function generateCommunityStories(): StoryItem[] {
  const users = getCommunityUsers();
  const list: StoryItem[] = [];
  const bgPalette = ['#0f5c41', '#c2410c', '#0369a1', '#9f1239', '#b45309', '#0f766e', '#1d4ed8', '#7c2d12'];
  for (let i = 0; i < 32; i += 1) {
    const u = users[6 + i];
    list.push({
      id: `bot-st-${i}`,
      authorId: u.id,
      authorName: u.name.split(' ')[0],
      authorRole: u.verified ? 'teacher' : 'student',
      authorQualification: u.qualification,
      avatarColor: u.avatarColor,
      photoUrl: u.photoUrl,
      text: STORY_QUOTES[i % STORY_QUOTES.length],
      bgColor: bgPalette[i % bgPalette.length],
      createdAt: new Date(Date.now() - 1000 * 60 * (30 + i * 18)).toISOString(),
      views: Math.floor(80 + pseudo(i * 11) * 920),
    });
  }
  return list;
}

export function generateSinglePost(index: number): SocialPost {
  const users = getCommunityUsers();
  const u = users[(index * 7 + 6) % users.length];
  const cid = u.courses[0] || COURSES_LIST[index % COURSES_LIST.length];
  const topic = STUDY_TOPICS[index % STUDY_TOPICS.length];
  const info = COURSE_LABELS[cid];
  const mod = index % 5;
  const type: SocialPost['type'] =
    mod === 0 ? 'photo' : mod === 1 ? 'note' : mod === 2 ? 'book' : mod === 3 ? 'poll' : 'test';
  const book = BOOKS[index % BOOKS.length];
  const likes = Math.floor(18 + pseudo(index + 19) * 1450);

  const commentCount = index % 3 === 0 ? 2 : 1;
  const comments: PostComment[] = [];
  for (let c = 0; c < commentCount; c += 1) {
    const cu = users[(index * 13 + c * 29 + 12) % users.length];
    comments.push({
      id: `bc-${index}-${c}`,
      authorName: cu.name,
      authorRole: cu.verified ? 'teacher' : 'student',
      text: COMMENT_TEMPLATES[(index + c) % COMMENT_TEMPLATES.length],
      scoreBadge: (index + c) % 2 === 0 ? `Score ${12 + ((index + c) % 9)}/20` : undefined,
      timestamp: new Date(Date.now() - 1000 * 60 * (10 + c * 15)).toISOString(),
    });
  }

  return {
    id: `gen-post-${index}`,
    type,
    authorId: u.id,
    authorName: u.name,
    authorRole: u.verified ? 'teacher' : 'student',
    authorQualification: u.qualification,
    avatarColor: u.avatarColor,
    authorPhotoUrl: u.photoUrl,
    title:
      type === 'book'
        ? book.title
        : type === 'poll'
          ? `Quick Poll #${index + 1}: Best way to revise ${topic}?`
          : `${topic} — Study Post #${index + 1}`,
    caption:
      type === 'photo'
        ? `Aaj ${topic} complete kiya! Focus Mode se revision fast ho jata hai. Apna score comment mein zaroor share karo! (#${cid.toUpperCase()})`
        : type === 'note'
          ? `High-yield revision points for ${topic}:\n• Core concept & definition ko short lines mein likhein.\n• Important formulas/Articles alag box mein highlight karein.\n• Revision Alerts mein Day-1 & Day-3 reminder lagao!`
          : type === 'book'
            ? `Recommended free book for ${cid.toUpperCase()}: ${book.summary}`
            : type === 'poll'
              ? `Vote karo dosto — kal ka community sprint kis method se rakhein?`
              : `New mini mock challenge on ${topic}! Tap Attempt in Reels aur comments mein badge drop karo.`,
    courseId: cid,
    subject: info.subj,
    createdAt: new Date(Date.now() - 1000 * 60 * (60 + index * 4)).toISOString(),
    likes,
    comments,
    mediaUrl: type === 'photo' ? POST_PHOTOS[index % POST_PHOTOS.length] : undefined,
    mediaType: type === 'photo' ? 'image' : undefined,
    bookId: type === 'book' ? book.id : undefined,
    bookSource: type === 'book' ? book.sourceName : undefined,
    bookOfficialUrl: type === 'book' ? book.officialUrl : undefined,
    coverColor: type === 'book' ? book.spineColor : undefined,
    attachmentName: type === 'note' ? `${topic.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 26)}.pdf` : undefined,
    attachmentType: type === 'note' ? 'text' : undefined,
    pollOptions:
      type === 'poll'
        ? [
            { id: `gp-${index}-a`, text: 'Timed Mock Test Sprint', votes: Math.floor(20 + pseudo(index + 1) * 180) },
            { id: `gp-${index}-b`, text: 'NCERT Line-by-Line Revision', votes: Math.floor(15 + pseudo(index + 2) * 160) },
            { id: `gp-${index}-c`, text: 'Handwritten Short Notes', votes: Math.floor(12 + pseudo(index + 3) * 140) },
          ]
        : undefined,
  };
}

export function getGeneratedPostsSlice(start: number, count: number, query = '', typeFilter = 'all'): { items: SocialPost[]; totalMatches: number } {
  // Fast indexed slice when no search/filter is narrowing heavily
  if (!query.trim() && typeFilter === 'all') {
    const items: SocialPost[] = [];
    const end = Math.min(TOTAL_GENERATED_POSTS, start + count);
    for (let i = start; i < end; i += 1) items.push(generateSinglePost(i));
    return { items, totalMatches: TOTAL_GENERATED_POSTS };
  }

  const q = query.trim().toLowerCase();
  const matched: SocialPost[] = [];
  let total = 0;
  // Scan compactly across all 10,000 indices
  for (let i = 0; i < TOTAL_GENERATED_POSTS; i += 1) {
    const mod = i % 5;
    const postType = mod === 0 ? 'photo' : mod === 1 ? 'note' : mod === 2 ? 'book' : mod === 3 ? 'poll' : 'test';
    if (typeFilter !== 'all' && postType !== typeFilter) continue;
    if (q) {
      const topic = STUDY_TOPICS[i % STUDY_TOPICS.length].toLowerCase();
      const cid = COURSES_LIST[i % COURSES_LIST.length].toLowerCase();
      const userName = FIRST_NAMES[(i * 7 + 6) % FIRST_NAMES.length].toLowerCase();
      if (!topic.includes(q) && !cid.includes(q) && !userName.includes(q)) continue;
    }
    if (total >= start && matched.length < count) {
      matched.push(generateSinglePost(i));
    }
    total += 1;
  }
  return { items: matched, totalMatches: total };
}

const REEL_GRADIENTS = [
  'linear-gradient(155deg, #064e3b 0%, #0d9488 58%, #0f172a 100%)',
  'linear-gradient(155deg, #7c2d12 0%, #ea580c 55%, #1c1917 100%)',
  'linear-gradient(155deg, #881337 0%, #e11d48 55%, #1e1b24 100%)',
  'linear-gradient(155deg, #0c4a6e 0%, #0284c7 55%, #0f172a 100%)',
  'linear-gradient(155deg, #134e4a 0%, #059669 55%, #111827 100%)',
  'linear-gradient(155deg, #78350f 0%, #d97706 55%, #1c1917 100%)',
];

export function generateCommunityReels(count = TOTAL_GENERATED_REELS): MockReel[] {
  const users = getCommunityUsers();
  const reels: MockReel[] = [];
  for (let i = 0; i < count; i += 1) {
    const tpl = REEL_TEMPLATES[i % REEL_TEMPLATES.length];
    const u = users[(i * 5 + 1) % 60];
    reels.push({
      id: `gen-reel-${i}`,
      authorId: u.id,
      authorName: u.name,
      authorRole: u.verified ? 'teacher' : 'student',
      authorQualification: u.qualification,
      avatarColor: u.avatarColor,
      authorPhotoUrl: u.photoUrl,
      courseId: tpl.cid,
      subject: tpl.subj,
      topic: `${tpl.subj} Challenge #${i + 1}`,
      difficulty: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard',
      question: `[#${i + 1}] ${tpl.q}`,
      options: tpl.opts,
      correctIndex: tpl.ans,
      explanationEn: tpl.expEn,
      explanationHi: tpl.expHi,
      bgGradient: REEL_GRADIENTS[i % REEL_GRADIENTS.length],
      likes: Math.floor(45 + pseudo(i + 31) * 980),
      comments:
        i % 2 === 0
          ? [
              {
                id: `grc-${i}`,
                authorName: users[(i + 9) % 100].name,
                authorRole: 'student',
                text: COMMENT_TEMPLATES[i % COMMENT_TEMPLATES.length],
                scoreBadge: `Score ${14 + (i % 7)}/20`,
                timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
              },
            ]
          : [],
      createdAt: new Date(Date.now() - 1000 * 60 * (90 + i * 7)).toISOString(),
    });
  }
  return reels;
}
