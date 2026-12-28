import type { CourseId } from '../types';

export interface ExtendedCourse {
  id: string;
  name: string;
  category:
    | 'School Boards'
    | 'Engineering & Science'
    | 'Medical & Bio'
    | 'UPSC & State PCS'
    | 'SSC, Railways & Police'
    | 'Banking & Insurance'
    | 'Coding, AI & IT'
    | 'Commerce, Law & MBA'
    | 'Teaching & Languages';
  baseCourseId: CourseId;
  level: string;
}

const RAW_COURSES: [ExtendedCourse['category'], CourseId, string, string[]][] = [
  [
    'School Boards',
    'class-10',
    'School',
    [
      'NCERT Class 1 All Subjects',
      'NCERT Class 2 All Subjects',
      'NCERT Class 3 All Subjects',
      'NCERT Class 4 All Subjects',
      'NCERT Class 5 All Subjects',
      'NCERT Class 6 All Subjects',
      'NCERT Class 7 All Subjects',
      'NCERT Class 8 All Subjects',
      'NCERT Class 9 Maths & Science',
      'CBSE Class 10 Boards Complete',
      'ICSE Class 10 Boards',
      'UP Board Class 10',
      'Bihar Board (BSEB) Class 10',
      'MP Board Class 10',
      'Rajasthan Board (RBSE) Class 10',
      'Maharashtra SSC Class 10',
      'West Bengal Madhyamik Class 10',
      'Tamil Nadu SSLC Class 10',
    ],
  ],
  [
    'School Boards',
    'class-12',
    'Senior Secondary',
    [
      'NCERT Class 11 Physics, Chem, Maths',
      'NCERT Class 11 Biology (PCB)',
      'CBSE Class 12 PCM Boards',
      'CBSE Class 12 PCB Boards',
      'CBSE Class 12 Arts / Humanities',
      'ICSE / ISC Class 12',
      'UP Board Class 12',
      'Bihar Board (BSEB) Class 12',
      'Maharashtra HSC Class 12',
      'Karnataka PUC II',
      'NIOS Open School (10th & 12th)',
    ],
  ],
  [
    'Engineering & Science',
    'jee',
    'Entrance / Degree',
    [
      'JEE Main 2027 Complete',
      'JEE Advanced Physics & Maths',
      'BITSAT Engineering Prep',
      'VITEEE / SRMJEEE / MET',
      'MHT CET / KCET / WBJEE',
      'CUET UG (Physics, Chem, Maths)',
      'GATE Computer Science (CS/IT)',
      'GATE Mechanical Engineering (ME)',
      'GATE Electrical Engineering (EE)',
      'GATE Electronics (ECE)',
      'GATE Civil Engineering (CE)',
      'IIT JAM Physics / Maths / Chemistry',
      'Polytechnic / ITI Technical Prep',
      'B.Sc Physics, Chemistry & Mathematics',
    ],
  ],
  [
    'Medical & Bio',
    'neet',
    'Medical',
    [
      'NEET UG Complete (PCB)',
      'AIIMS B.Sc Nursing Entrance',
      'NEET PG Medical Basics',
      'B.Pharm / D.Pharm Pharmacy',
      'CUET UG Biology & Biotech',
      'ICAR AIEEA Agriculture',
      'Paramedical & Lab Technician',
      'B.Sc Biotechnology & Microbiology',
    ],
  ],
  [
    'UPSC & State PCS',
    'upsc',
    'Civil Services',
    [
      'UPSC CSE Prelims (GS + CSAT)',
      'UPSC CSE Mains Answer Writing',
      'UPPSC PCS Complete',
      'BPSC Bihar PCS',
      'MPPSC Madhya Pradesh PCS',
      'RPSC RAS Rajasthan',
      'MPSC Maharashtra PCS',
      'WBCS West Bengal Civil Services',
      'TNPSC Group 1 / 2 / 4',
      'KPSC Karnataka PCS',
      'HPSC Haryana & UKPSC',
      'UPSC CDS (Combined Defence)',
      'UPSC NDA & NA',
      'UPSC CAPF Assistant Commandant',
      'UPSC EPFO Enforcement Officer',
    ],
  ],
  [
    'SSC, Railways & Police',
    'ssc',
    'Govt Exams',
    [
      'SSC CGL Tier 1 & 2',
      'SSC CHSL (10+2)',
      'SSC MTS & Havaldar',
      'SSC GD Constable',
      'SSC CPO (SI in Delhi Police/CAPF)',
      'SSC JE (Junior Engineer)',
      'SSC Stenographer C & D',
      'RRB NTPC Graduate & UG',
      'RRB Group D (Level 1)',
      'RRB ALP & Technician',
      'RRB JE (Railway Engineer)',
      'RPF Constable & SI',
      'Delhi Police Constable & Head Const.',
      'UP Police Constable & SI',
      'Bihar Police Constable & Daroga',
      'India Post GDS & Postal Exams',
    ],
  ],
  [
    'Banking & Insurance',
    'banking',
    'Finance Exams',
    [
      'IBPS PO Prelims & Mains',
      'IBPS Clerk Complete',
      'IBPS SO (IT / Marketing / Law)',
      'IBPS RRB PO & Office Assistant',
      'SBI PO Complete',
      'SBI Clerk (Junior Associate)',
      'RBI Grade B Officer',
      'RBI Assistant',
      'NABARD Grade A & B',
      'LIC AAO / ADO Insurance',
      'NIACL AO & Assistant',
      'SEBI Grade A Officer',
    ],
  ],
  [
    'Coding, AI & IT',
    'coding',
    'Tech Skills',
    [
      'Python Programming (Zero to Pro)',
      'JavaScript & TypeScript Complete',
      'React & Modern Web Development',
      'Node.js & REST API Backend',
      'Data Structures & Algorithms (DSA)',
      'Java Core & Spring Basics',
      'C & C++ Problem Solving',
      'SQL, Databases & MongoDB',
      'HTML5, CSS3 & Responsive UI',
      'Machine Learning & AI Basics',
      'Data Science & Pandas',
      'Cyber Security Fundamentals',
      'Cloud & Linux Essentials',
      'Android App Dev (Kotlin / PWA)',
      'Microsoft Excel, Power BI & SQL',
    ],
  ],
  [
    'Commerce, Law & MBA',
    'commerce',
    'Professional',
    [
      'CA Foundation (ICAI)',
      'CA Intermediate Basics',
      'CS Executive Entrance (CSEET)',
      'CMA Foundation',
      'B.Com / M.Com Core Subjects',
      'Tally Prime & GST Accounting',
      'CAT / XAT / SNAP MBA Prep',
      'CUET Commerce & Economics',
      'CLAT / AILET Law Entrance',
      'LLB Constitution & Legal Studies',
      'Financial Literacy & Stock Basics',
    ],
  ],
  [
    'Teaching & Languages',
    'general',
    'Teaching / Skills',
    [
      'CTET Paper 1 & Paper 2',
      'UPTET / Bihar STET / REET',
      'KVS & NVS TGT / PGT / PRT',
      'UGC NET Paper 1 & Teaching Aptitude',
      'Spoken English & Grammar Mastery',
      'Hindi Sahitya & Vyakaran',
      'Sanskrit Basics & Grammar',
      'Personality, Resume & Interview Prep',
    ],
  ],
];

export const EXTENDED_COURSES: ExtendedCourse[] = RAW_COURSES.flatMap(
  ([category, baseCourseId, level, names], gIdx) =>
    names.map((name, idx) => ({
      id: `ec-${gIdx}-${idx}`,
      name,
      category,
      baseCourseId,
      level,
    }))
);

export const EXTENDED_COURSE_CATEGORIES: ExtendedCourse['category'][] = [
  'School Boards',
  'Engineering & Science',
  'Medical & Bio',
  'UPSC & State PCS',
  'SSC, Railways & Police',
  'Banking & Insurance',
  'Coding, AI & IT',
  'Commerce, Law & MBA',
  'Teaching & Languages',
];
