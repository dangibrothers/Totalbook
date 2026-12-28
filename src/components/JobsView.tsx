import { useState } from 'react';
import {
  Search,
  ExternalLink,
  ShieldCheck,
  Bookmark,
  Bell,
} from 'lucide-react';
import type { JobPortalItem } from '../types';
import type { UIStrings } from '../data/translations';

interface JobsViewProps {
  portals: JobPortalItem[];
  savedJobIds: string[];
  t: UIStrings;
  onToggleSave: (id: string) => void;
  onRemindToApply: (portal: JobPortalItem) => void;
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'All Portals' },
  { id: 'central', label: 'Central Govt' },
  { id: 'railways', label: 'Railways' },
  { id: 'banking', label: 'Banking' },
  { id: 'private', label: 'Private & Internships' },
  { id: 'defence', label: 'Defence' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'state', label: 'State / Gazette' },
];

export function JobsView({
  portals,
  savedJobIds,
  t,
  onToggleSave,
  onRemindToApply,
}: JobsViewProps) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');
  const [qual, setQual] = useState('all');
  const [onlySaved, setOnlySaved] = useState(false);

  const filtered = portals.filter((p) => {
    if (onlySaved && !savedJobIds.includes(p.id)) return false;
    if (cat !== 'all' && p.category !== cat) return false;
    if (qual !== 'all' && p.qualification !== 'Any' && p.qualification !== qual) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.jobsTitle}</h1>
        <p className="page-subtitle">{t.jobsSub}</p>
      </div>

      <div className="surface-subtle row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <ShieldCheck size={19} style={{ color: 'var(--accent-blue)', marginTop: 2, flexShrink: 0 }} />
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          <strong>Verified Official Sources Only:</strong> Every link goes directly to an official government-approved portal (<code>.gov.in</code>, <code>.nic.in</code>, <code>ibps.in</code>, <code>sbi.co.in</code>, <code>aicte-india.org</code>). Always check exact vacancy counts, eligibility, and last dates on the linked official website.
        </p>
      </div>

      <div className="surface stack-md">
        <div className="row-wrap">
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={17}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              id="jobs-search"
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Search SSC, Railway, Private, 10th pass, Internship..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            id="jobs-qual"
            className="select"
            style={{ maxWidth: 180 }}
            value={qual}
            onChange={(e) => setQual(e.target.value)}
          >
            <option value="all">All Qualifications</option>
            <option value="10th">10th Pass</option>
            <option value="12th">12th Pass</option>
            <option value="Graduate">Graduate</option>
            <option value="B.Tech">B.Tech / Diploma</option>
          </select>
          <button
            className={`btn btn-sm ${onlySaved ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setOnlySaved((s) => !s)}
          >
            <Bookmark size={14} fill={onlySaved ? 'currentColor' : 'none'} /> Saved ({savedJobIds.length})
          </button>
        </div>

        <div className="chip-row">
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`chip ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((portal) => {
          const saved = savedJobIds.includes(portal.id);
          return (
            <article key={portal.id} className="surface stack-md">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div className="stack-sm" style={{ gap: 5 }}>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className="tag tag-blue">
                      <ShieldCheck size={12} /> {t.officialVerified}
                    </span>
                    <span className="tag">{portal.badge}</span>
                    <span className="tag">{portal.qualification}</span>
                  </div>
                  <h3>{portal.title}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {portal.organization}
                  </div>
                </div>
                <button
                  className="btn-icon"
                  aria-label="Save job portal"
                  onClick={() => onToggleSave(portal.id)}
                >
                  <Bookmark size={17} fill={saved ? 'var(--brand-text)' : 'none'} style={{ color: saved ? 'var(--brand-text)' : undefined }} />
                </button>
              </div>

              <p style={{ fontSize: '0.89rem', color: 'var(--text-secondary)' }}>{portal.summary}</p>

              <div className="row-between">
                <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                  {portal.domain} • {portal.frequency}
                </span>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onRemindToApply(portal)}
                    title="Add reminder to check this job portal"
                  >
                    <Bell size={14} /> Alert
                  </button>
                  <a
                    href={portal.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Open Official <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
