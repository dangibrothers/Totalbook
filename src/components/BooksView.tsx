import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Bookmark,
  ExternalLink,
  BookOpen,
  X,
  Sparkles,
  ClipboardCheck,
  CheckCircle2,
  Plus,
  Minus,
  Globe,
  Loader2,
  Download,
  Library,
} from 'lucide-react';
import type { BookItem, CourseId } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSES } from '../data/courses';
import {
  searchGutendexBooks,
  searchOpenLibraryBooks,
  type ExternalBook,
} from '../utils/freeBooksApi';

interface BooksViewProps {
  books: BookItem[];
  savedBookIds: string[];
  activeCourse: CourseId;
  t: UIStrings;
  readingBook: BookItem | null;
  onSetReadingBook: (book: BookItem | null) => void;
  onToggleSave: (bookId: string) => void;
  onChapterCompleted: () => void;
  onAskGeminiAbout: (topic: string) => void;
  onStartSubjectTest: (subject: string) => void;
}

const LIVE_TOPICS = [
  { id: 'all', label: 'All Topics' },
  { id: 'science', label: 'Science' },
  { id: 'mathematics', label: 'Mathematics' },
  { id: 'physics', label: 'Physics' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'biology', label: 'Biology' },
  { id: 'history', label: 'History' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'economics', label: 'Economics' },
  { id: 'computer science', label: 'Computer Science' },
  { id: 'literature', label: 'Literature' },
  { id: 'law', label: 'Law & Polity' },
  { id: 'poetry', label: 'Poetry' },
];

const LIVE_LANGS = [
  { id: 'all', label: 'All Languages' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
  { id: 'sa', label: 'Sanskrit' },
  { id: 'bn', label: 'Bengali' },
  { id: 'ta', label: 'Tamil' },
  { id: 'te', label: 'Telugu' },
  { id: 'mr', label: 'Marathi' },
  { id: 'fr', label: 'French' },
  { id: 'de', label: 'German' },
];

export function BooksView({
  books,
  savedBookIds,
  activeCourse,
  t,
  readingBook,
  onSetReadingBook,
  onToggleSave,
  onChapterCompleted,
  onAskGeminiAbout,
  onStartSubjectTest,
}: BooksViewProps) {
  const [mode, setMode] = useState<'live' | 'curated' | 'shelf'>('live');

  // Curated local library
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState<string>(activeCourse === 'general' ? 'all' : activeCourse);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [fontSize, setFontSize] = useState(17);

  // Live 70,000+ Free Books (Gutendex + Open Library)
  const [liveProvider, setLiveProvider] = useState<'gutendex' | 'openlibrary'>('gutendex');
  const [liveQuery, setLiveQuery] = useState('');
  const [liveTopic, setLiveTopic] = useState('all');
  const [liveLang, setLiveLang] = useState('en');
  const [liveBooks, setLiveBooks] = useState<ExternalBook[]>([]);
  const [liveTotal, setLiveTotal] = useState<number>(75000);
  const [livePage, setLivePage] = useState(1);
  const [liveHasMore, setLiveHasMore] = useState(false);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const fetchLiveBooks = useCallback(
    async (pageNum: number, append: boolean, qOverride?: string) => {
      setLiveLoading(true);
      setLiveError(null);
      try {
        const q = qOverride !== undefined ? qOverride : liveQuery;
        const result =
          liveProvider === 'gutendex'
            ? await searchGutendexBooks({
                query: q,
                topic: liveTopic,
                language: liveLang,
                page: pageNum,
              })
            : await searchOpenLibraryBooks({
                query: q,
                subject: liveTopic,
                language: liveLang,
                page: pageNum,
              });
        setLiveTotal(result.totalCount);
        setLiveBooks((prev) => (append ? [...prev, ...result.books] : result.books));
        setLiveHasMore(result.hasMore);
        setLivePage(pageNum);
      } catch {
        setLiveError('Could not reach live catalog right now. You can browse the offline NCERT & Curated Library tab anytime!');
      } finally {
        setLiveLoading(false);
      }
    },
    [liveProvider, liveQuery, liveTopic, liveLang]
  );

  useEffect(() => {
    if (mode === 'live' && liveBooks.length === 0 && !liveLoading) {
      fetchLiveBooks(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, liveProvider, liveTopic, liveLang]);

  const filteredCurated = books.filter((book) => {
    if (mode === 'shelf' && !savedBookIds.includes(book.id)) return false;
    if (mode === 'curated' && courseFilter !== 'all' && !book.courses.includes(courseFilter as CourseId)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        book.title.toLowerCase().includes(q) ||
        book.subject.toLowerCase().includes(q) ||
        book.sourceName.toLowerCase().includes(q) ||
        book.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openBook = (book: BookItem) => {
    setChapterIdx(0);
    onSetReadingBook(book);
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="row-wrap" style={{ gap: 10 }}>
          <h1>{t.booksTitle}</h1>
          <span className="tag tag-green">
            <Library size={12} /> 70,000+ Free Books Live
          </span>
        </div>
        <p className="page-subtitle">
          Search over <strong>70,000+ completely free books</strong> live from Project Gutenberg (Gutendex) and <strong>millions of full-text books</strong> from Open Library — plus NCERT, ePathshala, DIKSHA, NDLI & offline chapters right inside TotalBook.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="tabs">
        <button id="books-mode-live" className={`tab-btn ${mode === 'live' ? 'active' : ''}`} onClick={() => setMode('live')}>
          <Globe size={15} /> Live Library (70,000+ Free)
        </button>
        <button id="books-mode-curated" className={`tab-btn ${mode === 'curated' ? 'active' : ''}`} onClick={() => setMode('curated')}>
          <BookOpen size={15} /> NCERT & Offline Notes ({books.length})
        </button>
        <button id="books-shelf-tab" className={`tab-btn ${mode === 'shelf' ? 'active' : ''}`} onClick={() => setMode('shelf')}>
          <Bookmark size={14} /> {t.savedShelf} ({savedBookIds.length})
        </button>
      </div>

      {mode === 'live' && (
        <div className="stack-md">
          <div className="surface stack-md">
            <form
              className="row-wrap"
              onSubmit={(e) => {
                e.preventDefault();
                fetchLiveBooks(1, false);
              }}
            >
              <div style={{ position: 'relative', flex: '1 1 260px' }}>
                <Search
                  size={17}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  id="live-books-search"
                  className="input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Search 70,000+ free books (e.g. Physics, Gita, Euclid, Python, Dickens)..."
                  value={liveQuery}
                  onChange={(e) => setLiveQuery(e.target.value)}
                />
              </div>
              <select
                id="live-provider-select"
                className="select"
                style={{ maxWidth: 210 }}
                value={liveProvider}
                onChange={(e) => {
                  setLiveBooks([]);
                  setLiveProvider(e.target.value as 'gutendex' | 'openlibrary');
                }}
              >
                <option value="gutendex">Project Gutenberg (75K+)</option>
                <option value="openlibrary">Open Library (Millions)</option>
              </select>
              <select
                id="live-lang-select"
                className="select"
                style={{ maxWidth: 150 }}
                value={liveLang}
                onChange={(e) => {
                  setLiveBooks([]);
                  setLiveLang(e.target.value);
                }}
              >
                {LIVE_LANGS.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>
              <button id="live-books-search-btn" className="btn btn-primary" type="submit" disabled={liveLoading}>
                {liveLoading ? <Loader2 size={16} /> : <Search size={16} />} Search
              </button>
            </form>

            <div className="chip-row">
              {LIVE_TOPICS.map((tp) => (
                <button
                  key={tp.id}
                  className={`chip ${liveTopic === tp.id ? 'active' : ''}`}
                  onClick={() => {
                    setLiveBooks([]);
                    setLiveTopic(tp.id);
                  }}
                >
                  {tp.label}
                </button>
              ))}
            </div>

            <div className="row-between" style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <span>
                Showing <strong style={{ color: 'var(--text-primary)' }}>{liveBooks.length}</strong> of{' '}
                <strong style={{ color: 'var(--brand-text)' }}>{liveTotal.toLocaleString()}</strong> free books available in{' '}
                {liveProvider === 'gutendex' ? 'Project Gutenberg (Gutendex)' : 'Open Library'}
              </span>
              {liveBooks.length > 0 && (
                <span>Zero API Key • 100% Legal Public Access</span>
              )}
            </div>
          </div>

          {liveError && (
            <div className="surface-subtle stack-sm" style={{ color: 'var(--accent-danger)' }}>
              <p>{liveError}</p>
              <div className="row-wrap">
                <button className="btn btn-secondary btn-sm" onClick={() => fetchLiveBooks(1, false)}>Retry Live Search</button>
                <button className="btn btn-primary btn-sm" onClick={() => setMode('curated')}>Open Offline Books</button>
              </div>
            </div>
          )}

          {liveLoading && liveBooks.length === 0 ? (
            <div className="surface" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
              <Loader2 size={28} style={{ marginBottom: 8 }} />
              <p>Searching free books catalog...</p>
            </div>
          ) : (
            <div className="grid-3">
              {liveBooks.map((eb) => (
                <article key={eb.id} className="book-card">
                  <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                    {eb.coverUrl ? (
                      <img
                        src={eb.coverUrl}
                        alt={eb.title}
                        loading="lazy"
                        style={{
                          width: 68,
                          height: 98,
                          objectFit: 'cover',
                          borderRadius: 6,
                          border: '1px solid var(--border-light)',
                          flexShrink: 0,
                          background: 'var(--bg-subtle)',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 68,
                          height: 98,
                          borderRadius: 6,
                          background: '#14533C',
                          color: '#fffdf8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <BookOpen size={22} />
                      </div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3
                        style={{
                          fontSize: '0.95rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {eb.title}
                      </h3>
                      <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {eb.authors.join(', ')}
                      </div>
                      <div className="row-wrap" style={{ gap: 4, marginTop: 6 }}>
                        <span className="tag tag-green" style={{ fontSize: '0.7rem' }}>{eb.formatLabel}</span>
                        {eb.languages[0] && (
                          <span className="tag" style={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                            {eb.languages[0]}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {eb.subjects.length > 0 && (
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', flex: 1 }}>
                      {eb.subjects.join(' • ')}
                    </p>
                  )}

                  <div className="row-wrap" style={{ gap: 8 }}>
                    <a
                      href={eb.readUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                    >
                      <BookOpen size={14} /> Read Free
                    </a>
                    {eb.downloadUrl && (
                      <a
                        href={eb.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                        title="Download / Book page"
                      >
                        <Download size={14} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {liveHasMore && (
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <button
                id="btn-load-more-books"
                className="btn btn-secondary"
                disabled={liveLoading}
                onClick={() => fetchLiveBooks(livePage + 1, true)}
              >
                {liveLoading ? 'Loading...' : 'Load More Free Books'}
              </button>
            </div>
          )}
        </div>
      )}

      {mode !== 'live' && (
        <>
          <div className="surface stack-md">
            <div style={{ position: 'relative' }}>
              <Search
                size={17}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="books-search-input"
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {mode === 'curated' && (
              <div className="chip-row">
                <button
                  className={`chip ${courseFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCourseFilter('all')}
                >
                  {t.allFilter}
                </button>
                {COURSES.filter((c) => c.id !== 'general').map((c) => (
                  <button
                    key={c.id}
                    className={`chip ${courseFilter === c.id ? 'active' : ''}`}
                    onClick={() => setCourseFilter(c.id)}
                  >
                    {c.shortName}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredCurated.length === 0 ? (
            <div className="surface" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <BookOpen size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
              <p>No books match this filter. Try switching to “All” or Live Library.</p>
            </div>
          ) : (
            <div className="grid-3">
              {filteredCurated.map((book) => {
                const saved = savedBookIds.includes(book.id);
                return (
                  <article key={book.id} className="book-card">
                    <div className="book-spine" style={{ background: book.spineColor }}>
                      <div className="row-between">
                        <span className="book-spine-source">{book.sourceName}</span>
                        <button
                          aria-label={saved ? 'Remove from shelf' : 'Save to shelf'}
                          onClick={() => onToggleSave(book.id)}
                          style={{
                            background: 'rgba(255,255,255,0.16)',
                            border: 'none',
                            borderRadius: 6,
                            padding: 5,
                            color: '#fff',
                            display: 'flex',
                          }}
                        >
                          <Bookmark size={15} fill={saved ? '#fff' : 'none'} />
                        </button>
                      </div>
                      <div className="book-spine-title">{book.title}</div>
                    </div>

                    <div className="row-wrap" style={{ gap: 6 }}>
                      <span className="tag tag-green">{book.subject}</span>
                      <span className="tag">{book.language}</span>
                      <span className="tag">{book.pages}p</span>
                    </div>

                    <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', flex: 1 }}>
                      {book.summary}
                    </p>

                    <div className="row-wrap" style={{ gap: 8 }}>
                      <button
                        id={`read-book-${book.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => openBook(book)}
                      >
                        <BookOpen size={14} /> {t.readNow}
                      </button>
                      <a
                        href={book.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                        title={t.officialDownload}
                      >
                        <ExternalLink size={14} /> PDF
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Official Free Libraries Strip */}
      <div className="surface-subtle stack-sm">
        <h3>Official Free Government & Open Textbook Portals</h3>
        <div className="row-wrap">
          {[
            { name: 'NCERT Official PDFs', url: 'https://ncert.nic.in/textbook.php' },
            { name: 'ePathshala (Govt)', url: 'https://epathshala.nic.in/' },
            { name: 'DIKSHA Portal', url: 'https://diksha.gov.in/' },
            { name: 'NDLI (IIT Kharagpur)', url: 'https://ndl.iitkgp.ac.in/' },
            { name: 'SWAYAM Free Courses', url: 'https://swayam.gov.in/' },
            { name: 'OpenStax Textbooks', url: 'https://openstax.org/' },
            { name: 'Project Gutenberg (75K+)', url: 'https://www.gutenberg.org/' },
            { name: 'Open Library (Millions)', url: 'https://openlibrary.org/' },
          ].map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              {portal.name} <ExternalLink size={13} />
            </a>
          ))}
        </div>
      </div>

      {/* Built-in Chapter Reader Modal */}
      {readingBook && (
        <div className="reader-overlay" onClick={() => onSetReadingBook(null)}>
          <div className="reader-modal" role="dialog" aria-modal="true" aria-label={readingBook.title} onClick={(e) => e.stopPropagation()}>
            <div className="chat-header" style={{ background: 'var(--bg-subtle)' }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {readingBook.title}
                </h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {readingBook.sourceName} • {readingBook.chapters[chapterIdx]?.readMinutes ?? 5} min read
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button className="btn-icon" onClick={() => setFontSize((s) => Math.max(14, s - 1))} aria-label="Smaller text">
                  <Minus size={16} />
                </button>
                <button className="btn-icon" onClick={() => setFontSize((s) => Math.min(24, s + 1))} aria-label="Larger text">
                  <Plus size={16} />
                </button>
                <button className="btn-icon" onClick={() => onSetReadingBook(null)} aria-label="Close reader">
                  <X size={20} />
                </button>
              </div>
            </div>

            {readingBook.chapters.length > 1 && (
              <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: 8, overflowX: 'auto' }}>
                {readingBook.chapters.map((ch, idx) => (
                  <button
                    key={ch.title}
                    className={`chip ${chapterIdx === idx ? 'active' : ''}`}
                    onClick={() => setChapterIdx(idx)}
                  >
                    {ch.title}
                  </button>
                ))}
              </div>
            )}

            <div className="reader-body" style={{ fontSize }}>
              {readingBook.chapters[chapterIdx] && (
                <>
                  <h3>{readingBook.chapters[chapterIdx].title}</h3>
                  {readingBook.chapters[chapterIdx].paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}

                  <div className="surface-subtle stack-sm" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.92rem', marginTop: 18 }}>
                    <strong>Key Exam Takeaways</strong>
                    {readingBook.chapters[chapterIdx].keyTakeaways.map((tk, i) => (
                      <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                        <CheckCircle2 size={16} style={{ color: 'var(--brand-text)', marginTop: 3, flexShrink: 0 }} />
                        <span>{tk}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="chat-header" style={{ borderTop: '1px solid var(--border-light)', borderBottom: 'none', flexWrap: 'wrap' }}>
              <div className="row-wrap">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onChapterCompleted();
                    onSetReadingBook(null);
                  }}
                >
                  <CheckCircle2 size={14} /> Mark Chapter Done
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    const topic = readingBook.chapters[chapterIdx]?.title || readingBook.subject;
                    onSetReadingBook(null);
                    onAskGeminiAbout(topic);
                  }}
                >
                  <Sparkles size={14} /> Ask Gemini
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const subj = readingBook.subject;
                    onSetReadingBook(null);
                    onStartSubjectTest(subj);
                  }}
                >
                  <ClipboardCheck size={14} /> Test {readingBook.subject}
                </button>
              </div>
              <a href={readingBook.officialUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                Full Official Book <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
