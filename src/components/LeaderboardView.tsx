import { useState } from 'react';
import { Trophy, Flame, BadgeCheck, MessageCircle, Search, Users } from 'lucide-react';
import type { StudyStats, UserProfile } from '../types';
import { getLeaderboardUsers, TOTAL_COMMUNITY_USERS } from '../utils/communityGenerator';

interface LeaderboardViewProps {
  user: UserProfile;
  stats: StudyStats;
  followedIds: string[];
  onToggleFollow: (id: string) => void;
  onMessageUser: (id: string, name: string) => void;
}

export function LeaderboardView({
  user,
  stats,
  followedIds,
  onToggleFollow,
  onMessageUser,
}: LeaderboardViewProps) {
  const [search, setSearch] = useState('');
  const leaders = getLeaderboardUsers();
  const userXp = stats.totalFocusMinutes * 8 + stats.testsCompleted * 120 + stats.pagesRead * 40;
  const userLevel = userXp >= 3000 ? 'Legend' : userXp >= 1500 ? 'Topper' : userXp >= 600 ? 'Scholar' : 'Rising Star';

  const filtered = leaders.filter((row) =>
    !search.trim()
      ? true
      : row.user.name.toLowerCase().includes(search.toLowerCase()) ||
        row.user.qualification.toLowerCase().includes(search.toLowerCase()) ||
        row.user.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="row-wrap" style={{ gap: 10 }}>
          <h1>Community & Leaderboard</h1>
          <span className="tag tag-green"><Users size={12} /> {TOTAL_COMMUNITY_USERS} Active Profiles</span>
        </div>
        <p className="page-subtitle">
          Top learners, verified teachers, daily streaks & XP rankings across TotalBook.
        </p>
      </div>

      {/* Your XP Banner */}
      <div className="surface row-between" style={{ background: 'linear-gradient(120deg, var(--brand-soft), var(--accent-saffron-soft))' }}>
        <div className="row" style={{ gap: 12 }}>
          <div className="post-avatar" style={{ width: 48, height: 48, background: user.avatarColor }}>
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <strong style={{ fontSize: '1.05rem' }}>{user.name} • {userLevel}</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {userXp.toLocaleString()} XP • {stats.streakDays}d Streak • {stats.testsCompleted} Tests
            </div>
          </div>
        </div>
        <span className="tag tag-saffron">
          <Trophy size={13} /> Keep climbing!
        </span>
      </div>

      <div className="surface stack-md">
        <div style={{ position: 'relative' }}>
          <Search size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 38 }}
            placeholder="Search students, teachers, cities, or subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="stack-sm">
          {filtered.map((row) => {
            const followed = followedIds.includes(row.user.id);
            const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
            return (
              <div
                key={row.user.id}
                className="row-between"
                style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--bg-subtle)', gap: 10, flexWrap: 'nowrap' }}
              >
                <div className="row" style={{ gap: 10, minWidth: 0, flex: 1, flexWrap: 'nowrap' }}>
                  <span style={{ fontWeight: 800, width: 32, textAlign: 'center', flexShrink: 0 }}>{medal}</span>
                  {row.user.photoUrl ? (
                    <img src={row.user.photoUrl} alt={row.user.name} className="post-avatar" style={{ width: 38, height: 38 }} />
                  ) : (
                    <div className="post-avatar" style={{ width: 38, height: 38, background: row.user.avatarColor }}>
                      {row.user.name.slice(0, 1)}
                    </div>
                  )}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.user.name}
                      </span>
                      {row.user.verified && <BadgeCheck size={14} style={{ color: '#0284c7', flexShrink: 0 }} />}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {row.user.qualification} • {row.xp.toLocaleString()} XP • <Flame size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {row.streak}d
                    </div>
                  </div>
                </div>
                <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                  <button
                    className={`btn btn-sm ${followed ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => onToggleFollow(row.user.id)}
                  >
                    {followed ? 'Following' : 'Follow'}
                  </button>
                  <button
                    className="btn btn-soft btn-sm"
                    onClick={() => onMessageUser(row.user.id, row.user.name)}
                    aria-label={`Message ${row.user.name}`}
                  >
                    <MessageCircle size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
