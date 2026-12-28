import { useState } from 'react';
import { Search, GraduationCap, CheckCircle2, BookOpen, ClipboardCheck, ArrowRight } from 'lucide-react';
import type { CourseId } from '../types';
import { EXTENDED_COURSES, EXTENDED_COURSE_CATEGORIES, type ExtendedCourse } from '../data/extendedCourses';

interface CoursesViewProps {
  activeCourseId: CourseId;
  onSelectCourse: (courseId: CourseId, courseLabel: string) => void;
  onOpenBooksFor: (courseId: CourseId) => void;
  onOpenTestsFor: (courseId: CourseId) => void;
}

export function CoursesView({
  activeCourseId,
  onSelectCourse,
  onOpenBooksFor,
  onOpenTestsFor,
}: CoursesViewProps) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<string>('all');

  const filtered = EXTENDED_COURSES.filter((c) => {
    if (cat !== 'all' && c.category !== cat) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleActivate = (course: ExtendedCourse) => {
    onSelectCourse(course.baseCourseId, course.name);
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="row-wrap" style={{ gap: 10 }}>
          <h1>All Courses & Exam Tracks</h1>
          <span className="tag tag-green">{EXTENDED_COURSES.length}+ Free Courses</span>
        </div>
        <p className="page-subtitle">
          Choose any school board, competitive exam, coding track, medical/engineering entrance, banking, law, or teaching course — TotalBook adapts books, mock tests, Gemini prompts, and revision reminders automatically.
        </p>
      </div>

      <div className="surface stack-md">
        <div style={{ position: 'relative' }}>
          <Search
            size={17}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            id="courses-search"
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search JEE, NEET, UPSC, BPSC, SSC CGL, Class 10, Python, CTET, CA, CLAT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-row">
          <button className={`chip ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>
            All ({EXTENDED_COURSES.length})
          </button>
          {EXTENDED_COURSE_CATEGORIES.map((category) => (
            <button
              key={category}
              className={`chip ${cat === category ? 'active' : ''}`}
              onClick={() => setCat(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {filtered.map((course) => {
          const isMatched = course.baseCourseId === activeCourseId;
          return (
            <article key={course.id} className="surface stack-sm" style={{ justifyContent: 'space-between' }}>
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="row-between">
                  <span className="tag tag-blue">{course.category}</span>
                  {isMatched && (
                    <span className="tag tag-green">
                      <CheckCircle2 size={12} /> Active Track
                    </span>
                  )}
                </div>
                <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                  <GraduationCap size={18} style={{ color: 'var(--brand-text)', marginTop: 2, flexShrink: 0 }} />
                  <h3 style={{ fontSize: '0.96rem' }}>{course.name}</h3>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{course.level} • Free Books + Tests</span>
              </div>

              <div className="row-wrap" style={{ gap: 6, marginTop: 8 }}>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleActivate(course)}
                >
                  Select <ArrowRight size={13} />
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  title="Open Free Books"
                  onClick={() => onOpenBooksFor(course.baseCourseId)}
                >
                  <BookOpen size={13} />
                </button>
                <button
                  className="btn btn-soft btn-sm"
                  title="Start Mock Test"
                  onClick={() => onOpenTestsFor(course.baseCourseId)}
                >
                  <ClipboardCheck size={13} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
