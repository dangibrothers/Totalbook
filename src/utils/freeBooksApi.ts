export interface ExternalBook {
  id: string;
  source: 'gutendex' | 'openlibrary';
  title: string;
  authors: string[];
  languages: string[];
  subjects: string[];
  coverUrl?: string;
  readUrl: string;
  downloadUrl?: string;
  formatLabel: string;
  downloadCount?: number;
  year?: number;
}

export interface ExternalBookResult {
  totalCount: number;
  books: ExternalBook[];
  hasMore: boolean;
  nextPage: number | null;
}

interface GutendexAuthor {
  name: string;
}

interface GutendexBook {
  id: number;
  title: string;
  authors: GutendexAuthor[];
  subjects: string[];
  languages: string[];
  download_count: number;
  formats: Record<string, string>;
}

interface GutendexResponse {
  count: number;
  next: string | null;
  results: GutendexBook[];
}

interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  language?: string[];
  subject?: string[];
  cover_i?: number;
  first_publish_year?: number;
  ia?: string[];
}

interface OpenLibraryResponse {
  numFound: number;
  docs: OpenLibraryDoc[];
}

const cache = new Map<string, ExternalBookResult>();

export async function searchGutendexBooks(params: {
  query?: string;
  topic?: string;
  language?: string;
  page?: number;
}): Promise<ExternalBookResult> {
  const { query = '', topic = '', language = 'all', page = 1 } = params;
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  if (query.trim()) qs.set('search', query.trim());
  if (topic.trim() && topic !== 'all') qs.set('topic', topic.trim());
  if (language && language !== 'all') qs.set('languages', language);

  const cacheKey = `gd:${qs.toString()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch(`https://gutendex.com/books/?${qs.toString()}`);
  if (!res.ok) throw new Error(`Gutendex HTTP ${res.status}`);
  const data = (await res.json()) as GutendexResponse;

  const books: ExternalBook[] = data.results.map((b) => {
    const htmlUrl =
      b.formats['text/html'] ||
      b.formats['text/html; charset=utf-8'] ||
      b.formats['text/plain; charset=utf-8'] ||
      b.formats['text/plain'] ||
      `https://www.gutenberg.org/ebooks/${b.id}`;
    const epubUrl = b.formats['application/epub+zip'] || b.formats['application/pdf'];
    const coverUrl = b.formats['image/jpeg'];
    return {
      id: `gd-${b.id}`,
      source: 'gutendex',
      title: b.title,
      authors: b.authors.length ? b.authors.map((a) => a.name) : ['Unknown Author'],
      languages: b.languages,
      subjects: b.subjects.slice(0, 3),
      coverUrl,
      readUrl: htmlUrl,
      downloadUrl: epubUrl || `https://www.gutenberg.org/ebooks/${b.id}`,
      formatLabel: b.formats['application/epub+zip'] ? 'EPUB / HTML Free' : 'HTML / TXT Free',
      downloadCount: b.download_count,
    };
  });

  const result: ExternalBookResult = {
    totalCount: data.count,
    books,
    hasMore: Boolean(data.next),
    nextPage: data.next ? page + 1 : null,
  };
  cache.set(cacheKey, result);
  return result;
}

export async function searchOpenLibraryBooks(params: {
  query?: string;
  subject?: string;
  language?: string;
  page?: number;
}): Promise<ExternalBookResult> {
  const { query = '', subject = '', language = 'all', page = 1 } = params;
  const qs = new URLSearchParams();
  const qParts: string[] = [];
  if (query.trim()) qParts.push(query.trim());
  if (subject.trim() && subject !== 'all') qParts.push(`subject:${subject.trim()}`);
  if (qParts.length === 0) qParts.push('textbook OR science OR history OR mathematics');
  qs.set('q', qParts.join(' '));
  qs.set('has_fulltext', 'true');
  if (language && language !== 'all') {
    const langMap: Record<string, string> = {
      en: 'eng',
      hi: 'hin',
      bn: 'ben',
      ta: 'tam',
      te: 'tel',
      mr: 'mar',
      gu: 'guj',
      sa: 'san',
      fr: 'fre',
      de: 'ger',
    };
    if (langMap[language]) qs.set('language', langMap[language]);
  }
  qs.set('fields', 'key,title,author_name,language,subject,cover_i,first_publish_year,ia');
  qs.set('limit', '18');
  qs.set('page', String(page));

  const cacheKey = `ol:${qs.toString()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch(`https://openlibrary.org/search.json?${qs.toString()}`);
  if (!res.ok) throw new Error(`OpenLibrary HTTP ${res.status}`);
  const data = (await res.json()) as OpenLibraryResponse;

  const books: ExternalBook[] = data.docs.map((d) => {
    const olUrl = `https://openlibrary.org${d.key}`;
    const iaId = d.ia?.[0];
    return {
      id: `ol-${d.key}`,
      source: 'openlibrary',
      title: d.title,
      authors: d.author_name?.slice(0, 2) || ['Open Library Contributor'],
      languages: d.language?.slice(0, 2) || ['en'],
      subjects: d.subject?.slice(0, 3) || ['General'],
      coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : undefined,
      readUrl: iaId ? `https://archive.org/details/${iaId}` : olUrl,
      downloadUrl: olUrl,
      formatLabel: iaId ? 'Read Free (Archive)' : 'Open Library',
      year: d.first_publish_year,
    };
  });

  const hasMore = page * 18 < data.numFound;
  const result: ExternalBookResult = {
    totalCount: data.numFound,
    books,
    hasMore,
    nextPage: hasMore ? page + 1 : null,
  };
  cache.set(cacheKey, result);
  return result;
}
