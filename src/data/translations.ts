import type { LanguageCode } from '../types';

export const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'hg', label: 'Hinglish', native: 'Hinglish' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
];

export interface UIStrings {
  tagline: string;
  navHome: string;
  navBooks: string;
  navCourses: string;
  navTutor: string;
  navTests: string;
  navFocus: string;
  navReminders: string;
  navPdf: string;
  navJobs: string;
  navGroups: string;
  signInGoogle: string;
  installApp: string;
  welcomeBack: string;
  heroSub: string;
  continueReading: string;
  startMockTest: string;
  openGemini: string;
  dueRevisions: string;
  daysLeft: string;
  streakDays: string;
  focusToday: string;
  testsDone: string;
  quickActions: string;
  recommendedBooks: string;
  booksTitle: string;
  booksSub: string;
  readNow: string;
  officialDownload: string;
  savedShelf: string;
  tutorTitle: string;
  tutorSub: string;
  openGeminiBrowser: string;
  testsTitle: string;
  testsSub: string;
  startTestBtn: string;
  submitTest: string;
  focusTitle: string;
  focusSub: string;
  remindersTitle: string;
  remindersSub: string;
  pdfTitle: string;
  pdfSub: string;
  jobsTitle: string;
  jobsSub: string;
  groupsTitle: string;
  groupsSub: string;
  createGroup: string;
  officialVerified: string;
  searchPlaceholder: string;
  allFilter: string;
  localModeNotice: string;
}

const EN: UIStrings = {
  tagline: 'Free study for every student',
  navHome: 'Home',
  navBooks: 'Free Books (70K+)',
  navCourses: '128+ Courses',
  navTutor: 'Gemini Tutor',
  navTests: 'Mock Tests',
  navFocus: 'Focus Mode',
  navReminders: 'Revision Alerts',
  navPdf: 'PDF Converter',
  navJobs: 'Govt & Private Jobs',
  navGroups: 'Chats & Groups',
  signInGoogle: 'Google Account',
  installApp: 'Install App (APK/PWA)',
  welcomeBack: 'Stay focused, keep learning',
  heroSub: 'Your free library of official books, smart mock tests, Gemini browser tutor, PDF tools, revision alerts, and verified govt job portals.',
  continueReading: 'Explore Free Books',
  startMockTest: 'Take Mock Test',
  openGemini: 'Gemini Tutor',
  dueRevisions: 'Due Revisions',
  daysLeft: 'days to target',
  streakDays: 'Day streak',
  focusToday: 'Focus today',
  testsDone: 'Tests taken',
  quickActions: 'Quick Study Desk',
  recommendedBooks: 'Recommended for your course',
  booksTitle: 'Free Books Library',
  booksSub: 'Read curated chapter notes offline inside TotalBook or open official free textbooks from NCERT, ePathshala, DIKSHA, NDLI & OpenStax.',
  readNow: 'Read Inside App',
  officialDownload: 'Official Free Link',
  savedShelf: 'My Shelf',
  tutorTitle: 'Gemini Study Tutor (Zero API Key)',
  tutorSub: 'Use Gemini directly in browser mode with one-click course prompts, or chat with the built-in offline study tutor.',
  openGeminiBrowser: 'Open Gemini in Browser',
  testsTitle: 'Course-Adaptive Mock Tests',
  testsSub: 'Practice timed tests automatically matched to your target course, with instant explanations and weak-topic revision tracking.',
  startTestBtn: 'Start Mock Test',
  submitTest: 'Submit Test',
  focusTitle: 'Full Focus Study Mode',
  focusSub: 'Eliminate distractions with a calm timer, optional Web Audio ambient sound, tab-switch tracking, and daily goal progress.',
  remindersTitle: 'Revision Alerts & Targets',
  remindersSub: 'Receive repeating study and revision nudges so important chapters stay fresh before exams.',
  pdfTitle: 'Free PDF Converter',
  pdfSub: 'Convert note photos to PDF, export formatted text notes, merge PDFs, or extract pages — 100% free inside your browser.',
  jobsTitle: 'Govt & Private Jobs (Official Portals)',
  jobsSub: 'Direct links to government-approved portals like NCS, SSC, UPSC, Railways, IBPS, DRDO, ISRO & AICTE Internships.',
  groupsTitle: 'Study Chats & Groups',
  groupsSub: 'Create study circles, ask doubts, share mock-test scores, and chat across tabs instantly.',
  createGroup: 'Create Group',
  officialVerified: 'Official Govt Portal',
  searchPlaceholder: 'Search books, topics, portals...',
  allFilter: 'All',
  localModeNotice: 'Local mode active (saved on your device)',
};

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: EN,
  hi: {
    tagline: 'हर छात्र के लिए मुफ्त पढ़ाई',
    navHome: 'होम',
    navBooks: 'मुफ्त किताबें (70K+)',
    navCourses: '128+ कोर्स',
    navTutor: 'जेमिनी ट्यूटर',
    navTests: 'मॉक टेस्ट',
    navFocus: 'फोकस मोड',
    navReminders: 'रिवीजन अलर्ट',
    navPdf: 'PDF कन्वर्टर',
    navJobs: 'सरकारी व प्राइवेट जॉब्स',
    navGroups: 'चैट्स और ग्रुप्स',
    signInGoogle: 'Google अकाउंट',
    installApp: 'ऐप इंस्टॉल करें (APK)',
    welcomeBack: 'पूरा फोकस रखें, आगे बढ़ें',
    heroSub: 'NCERT और सभी कोर्स की मुफ्त किताबें, मॉक टेस्ट, जेमिनी ब्राउज़र ट्यूटर, PDF टूल्स, रिवीजन नोटिफिकेशन और सरकारी जॉब्स एक ही जगह।',
    continueReading: 'मुफ्त किताबें देखें',
    startMockTest: 'मॉक टेस्ट दें',
    openGemini: 'जेमिनी ट्यूटर',
    dueRevisions: 'बाकी रिवीजन',
    daysLeft: 'दिन लक्ष्य तक',
    streakDays: 'दिन की स्ट्रीक',
    focusToday: 'आज का फोकस',
    testsDone: 'टेस्ट पूरे',
    quickActions: 'त्वरित स्टडी डेस्क',
    recommendedBooks: 'आपके कोर्स के लिए किताबें',
    booksTitle: 'मुफ्त किताबों की लाइब्रेरी',
    booksSub: 'ऐप के अंदर ही अध्याय नोट्स पढ़ें या NCERT, ePathshala, DIKSHA और OpenStax से आधिकारिक मुफ्त किताबें खोलें।',
    readNow: 'ऐप में पढ़ें',
    officialDownload: 'आधिकारिक लिंक',
    savedShelf: 'मेरी शेल्फ',
    tutorTitle: 'जेमिनी स्टडी ट्यूटर (बिना API Key)',
    tutorSub: 'एक क्लिक में तैयार प्रॉम्प्ट के साथ ब्राउज़र में Gemini खोलें या बिल्ट-इन ऑफलाइन ट्यूटर से तुरंत सीखें।',
    openGeminiBrowser: 'ब्राउज़र में Gemini खोलें',
    testsTitle: 'कोर्स आधारित मॉक टेस्ट',
    testsSub: 'आपके चुने हुए कोर्स के अनुसार टाइमर, नेगेटिव मार्किंग और विस्तृत समाधान के साथ टेस्ट दें।',
    startTestBtn: 'टेस्ट शुरू करें',
    submitTest: 'टेस्ट जमा करें',
    focusTitle: 'फुल फोकस स्टडी मोड',
    focusSub: 'शांत टाइमर, एम्बिएंट साउंड और टैब-स्विच ट्रैकिंग के साथ बिना भटके पढ़ाई करें।',
    remindersTitle: 'रिवीजन नोटिफिकेशन और टारगेट',
    remindersSub: 'समय-समय पर रिवीजन अलर्ट पाएं ताकि जरूरी अध्याय परीक्षा तक याद रहें।',
    pdfTitle: 'मुफ्त PDF कन्वर्टर',
    pdfSub: 'नोट्स की फोटो से PDF बनाएं, टेक्स्ट को PDF में बदलें, PDF जोड़ें या पेज निकालें — बिल्कुल मुफ्त।',
    jobsTitle: 'सरकारी व प्राइवेट नौकरियां (अधिकृत साइटें)',
    jobsSub: 'NCS, SSC, UPSC, रेलवे, IBPS, DRDO, ISRO और AICTE इंटर्नशिप के सीधे सरकारी पोर्टल लिंक।',
    groupsTitle: 'स्टडी चैट्स और ग्रुप्स',
    groupsSub: 'नए ग्रुप बनाएं, डाउट पूछें और अपने टेस्ट स्कोर दोस्तों के साथ साझा करें।',
    createGroup: 'नया ग्रुप बनाएं',
    officialVerified: 'आधिकारिक सरकारी पोर्टल',
    searchPlaceholder: 'किताबें, विषय या जॉब खोजें...',
    allFilter: 'सभी',
    localModeNotice: 'लोकल मोड चालू (डेटा आपके डिवाइस पर सुरक्षित)',
  },
  hg: {
    tagline: 'Har student ke liye free padhai',
    navHome: 'Home',
    navBooks: 'Free Books (70K+)',
    navCourses: '128+ Courses',
    navTutor: 'Gemini Tutor',
    navTests: 'Mock Tests',
    navFocus: 'Focus Mode',
    navReminders: 'Revision Alerts',
    navPdf: 'PDF Converter',
    navJobs: 'Govt & Private Jobs',
    navGroups: 'Chats & Groups',
    signInGoogle: 'Google Account',
    installApp: 'App Install Karein (APK)',
    welcomeBack: 'Full focus rakho, exam crack karo',
    heroSub: 'Saare courses ki free books, Gemini browser mode bina API ke, mock tests, baar-baar revision alerts, free PDF converter aur govt approved jobs ek hi app mein.',
    continueReading: 'Free Books Dekhein',
    startMockTest: 'Mock Test Dein',
    openGemini: 'Gemini Tutor',
    dueRevisions: 'Pending Revisions',
    daysLeft: 'din target tak',
    streakDays: 'Din ki streak',
    focusToday: 'Aaj ka focus',
    testsDone: 'Tests diye',
    quickActions: 'Quick Study Desk',
    recommendedBooks: 'Aapke course ke liye best books',
    booksTitle: 'Free Books Library',
    booksSub: 'App ke andar direct chapter notes padhein ya NCERT, ePathshala, DIKSHA & OpenStax se official free PDFs kholein.',
    readNow: 'App Mein Padhein',
    officialDownload: 'Official Free Link',
    savedShelf: 'Meri Shelf',
    tutorTitle: 'Gemini Tutor (Bina API Key)',
    tutorSub: 'Browser mode mein 1-click prompt ke saath Gemini chalao ya built-in smart offline tutor se turant doubts clear karo.',
    openGeminiBrowser: 'Gemini Browser Mein Kholein',
    testsTitle: 'Course-Based Mock Tests',
    testsSub: 'Jis course ko aap select karoge, uske according timed tests, solution aur weak topic revision automatic milega.',
    startTestBtn: 'Test Start Karein',
    submitTest: 'Test Submit Karein',
    focusTitle: 'Full Focus Study Mode',
    focusSub: 'Pomodoro timer, calm background sound aur tab-switch alert ke saath 100% study pe focus.',
    remindersTitle: 'Revision Alerts & Targets',
    remindersSub: 'Baar-baar revision notification bhejta hai taaki padha hua syllabus bhoolo nahi.',
    pdfTitle: 'Free PDF Converter',
    pdfSub: 'Photo/Notes se PDF banao, PDF merge karo ya pages nikalo — bilkul free, bina upload kiye.',
    jobsTitle: 'Free Govt & Private Jobs (Approved Sites)',
    jobsSub: 'Sirf government-approved portals jaise NCS, SSC, UPSC, Railways, IBPS, DRDO, ISRO & AICTE Internships.',
    groupsTitle: 'Study Chats & Groups',
    groupsSub: 'Apne course ke groups join karo, naye groups banao, doubts aur mock test score share karo.',
    createGroup: 'Naya Group Banao',
    officialVerified: 'Govt Approved Site',
    searchPlaceholder: 'Books, topics ya jobs search karein...',
    allFilter: 'Sabhi',
    localModeNotice: 'Local mode chalu (aapke device par saved)',
  },
  bn: {
    ...EN,
    tagline: 'প্রতিটি শিক্ষার্থীর জন্য বিনামূল্যে পড়াশোনা',
    navHome: 'হোম',
    navBooks: 'ফ্রি বই',
    navTutor: 'জেমিনি টিউটর',
    navTests: 'মক টেস্ট',
    navFocus: 'ফোকাস মোড',
    navReminders: 'রিভিশন অ্যালার্ট',
    navPdf: 'PDF কনভার্টার',
    navJobs: 'সরকারি ও বেসরকারি চাকরি',
    navGroups: 'চ্যাট ও গ্রুপ',
    signInGoogle: 'Google অ্যাকাউন্ট',
    welcomeBack: 'মনোযোগ রাখুন, এগিয়ে চলুন',
    booksTitle: 'বিনামূল্যে বইয়ের লাইব্রেরি',
    jobsTitle: 'সরকারি ও বেসরকারি চাকরি (অফিশিয়াল পোর্টাল)',
  },
  mr: {
    ...EN,
    tagline: 'प्रत्येक विद्यार्थ्यासाठी मोफत अभ्यास',
    navHome: 'होम',
    navBooks: 'मोफत पुस्तके',
    navTutor: 'जेमिनी ट्यूटर',
    navTests: 'मॉक टेस्ट',
    navFocus: 'फोकस मोड',
    navReminders: 'रिव्हिजन अलर्ट',
    navPdf: 'PDF कन्व्हर्टर',
    navJobs: 'सरकारी व खाजगी नोकऱ्या',
    navGroups: 'चॅट्स व ग्रुप्स',
    signInGoogle: 'Google खाते',
    welcomeBack: 'पूर्ण लक्ष द्या, यश मिळवा',
    booksTitle: 'मोफत पुस्तकांची लायब्ररी',
    jobsTitle: 'सरकारी व खाजगी नोकऱ्या (अधिकृत पोर्टल)',
  },
  ta: {
    ...EN,
    tagline: 'ஒவ்வொரு மாணவருக்கும் இலவச கல்வி',
    navHome: 'முகப்பு',
    navBooks: 'இலவச புத்தகங்கள்',
    navTutor: 'ஜெமினி ஆசிரியர்',
    navTests: 'மாதிரி தேர்வுகள்',
    navFocus: 'கவன முறை',
    navReminders: 'திருப்புதல் எச்சரிக்கை',
    navPdf: 'PDF மாற்றி',
    navJobs: 'அரசு & தனியார் வேலைகள்',
    navGroups: 'குழுக்கள் & அரட்டை',
    signInGoogle: 'Google கணக்கு',
    welcomeBack: 'கவனத்துடன் தொடர்ந்து படியுங்கள்',
    booksTitle: 'இலவச புத்தக நூலகம்',
    jobsTitle: 'அரசு மற்றும் தனியார் வேலைவாய்ப்புகள்',
  },
  te: {
    ...EN,
    tagline: 'ప్రతి విద్యార్థికి ఉచిత విద్య',
    navHome: 'హోమ్',
    navBooks: 'ఉచిత పుస్తకాలు',
    navTutor: 'జెమిని ట్యూటర్',
    navTests: 'మాక్ టెస్టులు',
    navFocus: 'ఫోకస్ మోడ్',
    navReminders: 'రివిజన్ అలర్ట్స్',
    navPdf: 'PDF కన్వర్టర్',
    navJobs: 'ప్రభుత్వ & ప్రైవేట్ ఉద్యోగాలు',
    navGroups: 'చాట్స్ & గ్రూప్స్',
    signInGoogle: 'Google ఖాతా',
    welcomeBack: 'దృష్టి పెట్టండి, ముందుకు సాగండి',
    booksTitle: 'ఉచిత పుస్తకాల లైబ్రరీ',
    jobsTitle: 'ప్రభుత్వ & ప్రైవేట్ ఉద్యోగాలు (అధికారిక సైట్లు)',
  },
  gu: {
    ...EN,
    tagline: 'દરેક વિદ્યાર્થી માટે મફત શિક્ષણ',
    navHome: 'હોમ',
    navBooks: 'મફત પુસ્તકો',
    navTutor: 'જેમિની ટ્યુટર',
    navTests: 'મોક ટેસ્ટ',
    navFocus: 'ફોકસ મોડ',
    navReminders: 'રિવિઝન એલર્ટ',
    navPdf: 'PDF કન્વર્ટર',
    navJobs: 'સરકારી અને ખાનગી નોકરીઓ',
    navGroups: 'ચેટ્સ અને ગ્રુપ્સ',
    signInGoogle: 'Google ખાતું',
    welcomeBack: 'સંપૂર્ણ ધ્યાન રાખો, આગળ વધો',
    booksTitle: 'મફત પુસ્તકોની લાઇબ્રેરી',
    jobsTitle: 'સરકારી અને ખાનગી નોકરીઓ (અધિકૃત પોર્ટલ)',
  },
};
