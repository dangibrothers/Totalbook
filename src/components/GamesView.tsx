import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Gamepad2,
  RotateCcw,
  Trophy,
  Dice5,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Zap,
  Brain,
  Grid3x3,
  Hash,
} from 'lucide-react';
import { playSoftChime } from '../utils/notifications';

interface GamesViewProps {
  onEarnXp: (minsEquivalent: number, gameName: string) => void;
}

type GameId = 'hub' | 'tictactoe' | 'ludo' | 'memory' | 'math' | '2048';

/* ==========================================================================
   1. Kaata-Zero (Tic-Tac-Toe) — vs Smart AI or 2-Player
   ========================================================================== */
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board: (string | null)[]): { winner: string | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: board.every(Boolean) ? 'DRAW' : null, line: [] };
}

function findBestMove(board: (string | null)[]): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  // Win if possible
  for (const i of empty) {
    const copy = [...board]; copy[i] = 'O';
    if (checkWinner(copy).winner === 'O') return i;
  }
  // Block player win
  for (const i of empty) {
    const copy = [...board]; copy[i] = 'X';
    if (checkWinner(copy).winner === 'X') return i;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[0] ?? 0;
}

function TicTacToeGame({ onWin }: { onWin: (label: string) => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [vsBot, setVsBot] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, D: 0 });
  const result = checkWinner(board);

  const handleMove = (idx: number) => {
    if (board[idx] || result.winner) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    const res = checkWinner(next);
    if (res.winner) {
      playSoftChime();
      setScores((s) => ({
        X: s.X + (res.winner === 'X' ? 1 : 0),
        O: s.O + (res.winner === 'O' ? 1 : 0),
        D: s.D + (res.winner === 'DRAW' ? 1 : 0),
      }));
      if (res.winner === 'X') onWin('Kaata-Zero');
      return;
    }
    if (vsBot && turn === 'X') {
      setTurn('O');
      setTimeout(() => {
        const botIdx = findBestMove(next);
        const afterBot = [...next];
        afterBot[botIdx] = 'O';
        setBoard(afterBot);
        const botRes = checkWinner(afterBot);
        if (botRes.winner) {
          setScores((s) => ({
            X: s.X + (botRes.winner === 'X' ? 1 : 0),
            O: s.O + (botRes.winner === 'O' ? 1 : 0),
            D: s.D + (botRes.winner === 'DRAW' ? 1 : 0),
          }));
        } else {
          setTurn('X');
        }
      }, 320);
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setTurn('X');
  };

  return (
    <div className="surface stack-md" style={{ maxWidth: 420, margin: '0 auto', textAlign: 'center' }}>
      <div className="row-between">
        <h3>Kaata-Zero (Tic-Tac-Toe)</h3>
        <div className="tabs">
          <button className={`tab-btn ${vsBot ? 'active' : ''}`} onClick={() => { setVsBot(true); reset(); }}>vs Bot</button>
          <button className={`tab-btn ${!vsBot ? 'active' : ''}`} onClick={() => { setVsBot(false); reset(); }}>2 Players</button>
        </div>
      </div>

      <div className="row" style={{ justifyContent: 'center', gap: 14, fontSize: '0.86rem' }}>
        <span className="tag tag-danger">X (You): {scores.X}</span>
        <span className="tag">Draw: {scores.D}</span>
        <span className="tag tag-blue">O ({vsBot ? 'Bot' : 'P2'}): {scores.O}</span>
      </div>

      <div className="ttt-grid">
        {board.map((val, idx) => {
          const isWin = result.line.includes(idx);
          return (
            <button
              key={idx}
              id={`ttt-cell-${idx}`}
              className={`ttt-cell ${val === 'X' ? 'x' : val === 'O' ? 'o' : ''} ${isWin ? 'win' : ''}`}
              onClick={() => handleMove(idx)}
            >
              {val}
            </button>
          );
        })}
      </div>

      <div className="row-between">
        <strong>
          {result.winner === 'DRAW'
            ? 'It’s a Draw!'
            : result.winner
              ? `${result.winner === 'X' ? 'You (X)' : vsBot ? 'Bot (O)' : 'Player 2 (O)'} Won! 🎉`
              : `Turn: ${turn === 'X' ? 'X (Kaata)' : 'O (Zero)'}`}
        </strong>
        <button className="btn btn-secondary btn-sm" onClick={reset}>
          <RotateCcw size={14} /> New Round
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. Mini Ludo (Classic Race — Red vs Green Bot / 2P)
   ========================================================================== */
const LUDO_RING = 24;
const SAFE_CELLS = new Set([0, 6, 12, 18]);

function MiniLudoGame({ onWin }: { onWin: (label: string) => void }) {
  // Position: -1 = in yard, 0..23 = main path, 24 = HOME (done)
  const [red, setRed] = useState<[number, number]>([-1, -1]);
  const [green, setGreen] = useState<[number, number]>([-1, -1]);
  const [turn, setTurn] = useState<'red' | 'green'>('red');
  const [dice, setDice] = useState<number>(6);
  const [rolled, setRolled] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [msg, setMsg] = useState('Red’s turn! Roll 6 to bring a token out.');
  const [winner, setWinner] = useState<string | null>(null);
  const [vsBot, setVsBot] = useState(true);

  const absPos = (player: 'red' | 'green', rel: number) => {
    if (rel < 0 || rel >= LUDO_RING) return -1;
    return player === 'red' ? rel : (rel + 12) % LUDO_RING;
  };

  const canMoveToken = (rel: number, d: number) => {
    if (rel === 24) return false;
    if (rel === -1) return d === 6;
    return rel + d <= 24;
  };

  const applyMove = useCallback((player: 'red' | 'green', tokIdx: number, d: number, rState: [number, number], gState: [number, number]) => {
    const mine: [number, number] = player === 'red' ? [...rState] : [...gState];
    const opp: [number, number] = player === 'red' ? [...gState] : [...rState];
    const cur = mine[tokIdx];
    const nextPos = cur === -1 ? 0 : cur + d;
    mine[tokIdx] = nextPos;

    let captured = false;
    const myAbs = absPos(player, nextPos);
    if (myAbs !== -1 && !SAFE_CELLS.has(myAbs)) {
      const oppPlayer = player === 'red' ? 'green' : 'red';
      opp.forEach((opRel, oi) => {
        if (absPos(oppPlayer, opRel) === myAbs) {
          opp[oi] = -1;
          captured = true;
        }
      });
    }

    const newRed = player === 'red' ? mine : opp;
    const newGreen = player === 'green' ? mine : opp;
    setRed(newRed);
    setGreen(newGreen);
    setRolled(false);

    if (mine[0] === 24 && mine[1] === 24) {
      playSoftChime();
      setWinner(player === 'red' ? 'Red (You)' : vsBot ? 'Green Bot' : 'Green (P2)');
      setMsg(`${player === 'red' ? 'Red' : 'Green'} brought both tokens HOME! 🏆`);
      if (player === 'red') onWin('Mini Ludo');
      return;
    }

    const bonusTurn = d === 6 || captured || nextPos === 24;
    if (captured) {
      playSoftChime();
      setMsg(`${player.toUpperCase()} captured opponent’s token! Bonus turn! 🔥`);
    } else if (nextPos === 24) {
      playSoftChime();
      setMsg(`${player.toUpperCase()} reached HOME! Bonus turn! 🎉`);
    } else if (bonusTurn) {
      setMsg(`${player.toUpperCase()} rolled 6 — roll again!`);
    } else {
      const nextT = player === 'red' ? 'green' : 'red';
      setTurn(nextT);
      setMsg(`${nextT === 'red' ? 'Red' : 'Green'}’s turn — roll the dice!`);
    }
  }, [onWin, vsBot]);

  const rollDice = useCallback(() => {
    if (rolling || rolled || winner) return;
    setRolling(true);
    setTimeout(() => {
      const d = Math.floor(Math.random() * 6) + 1;
      setDice(d);
      setRolling(false);
      const mine = turn === 'red' ? red : green;
      const valid = mine.map((rel, i) => (canMoveToken(rel, d) ? i : -1)).filter((i) => i !== -1);
      if (valid.length === 0) {
        setMsg(`${turn.toUpperCase()} rolled ${d} — no valid move! Skipping turn.`);
        const nxt = turn === 'red' ? 'green' : 'red';
        setTurn(nxt);
        setRolled(false);
      } else {
        setRolled(true);
        setMsg(`${turn.toUpperCase()} rolled ${d}! Tap a glowing token to move.`);
        if (turn === 'green' && vsBot) {
          setTimeout(() => {
            applyMove('green', valid[0], d, red, green);
          }, 550);
        }
      }
    }, 360);
  }, [applyMove, green, red, rolled, rolling, turn, vsBot, winner]);

  useEffect(() => {
    if (vsBot && turn === 'green' && !rolled && !rolling && !winner) {
      const t = setTimeout(rollDice, 750);
      return () => clearTimeout(t);
    }
  }, [vsBot, turn, rolled, rolling, winner, rollDice]);

  const reset = () => {
    setRed([-1, -1]);
    setGreen([-1, -1]);
    setTurn('red');
    setDice(6);
    setRolled(false);
    setWinner(null);
    setMsg('Red’s turn! Roll 6 to bring a token out.');
  };

  return (
    <div className="surface stack-md" style={{ maxWidth: 540, margin: '0 auto' }}>
      <div className="row-between">
        <h3>Mini Ludo (Red vs Green)</h3>
        <div className="tabs">
          <button className={`tab-btn ${vsBot ? 'active' : ''}`} onClick={() => { setVsBot(true); reset(); }}>vs Bot</button>
          <button className={`tab-btn ${!vsBot ? 'active' : ''}`} onClick={() => { setVsBot(false); reset(); }}>2P</button>
        </div>
      </div>

      {/* Compact Visual Track */}
      <div className="ludo-track">
        {Array.from({ length: LUDO_RING }).map((_, absIdx) => {
          const rHere = red.map((rel, i) => (absPos('red', rel) === absIdx ? i : -1)).filter((i) => i !== -1);
          const gHere = green.map((rel, i) => (absPos('green', rel) === absIdx ? i : -1)).filter((i) => i !== -1);
          const isSafe = SAFE_CELLS.has(absIdx);
          return (
            <div key={absIdx} className={`ludo-cell ${isSafe ? 'safe' : ''}`}>
              <span className="ludo-cell-num">{isSafe ? '★' : absIdx + 1}</span>
              <div className="row" style={{ gap: 2, justifyContent: 'center' }}>
                {rHere.map((ti) => (
                  <button
                    key={`r-${ti}`}
                    className={`ludo-token red ${turn === 'red' && rolled && canMoveToken(red[ti], dice) ? 'pulse' : ''}`}
                    onClick={() => turn === 'red' && rolled && canMoveToken(red[ti], dice) && applyMove('red', ti, dice, red, green)}
                  >
                    {ti + 1}
                  </button>
                ))}
                {gHere.map((ti) => (
                  <button
                    key={`g-${ti}`}
                    className={`ludo-token green ${turn === 'green' && rolled && !vsBot && canMoveToken(green[ti], dice) ? 'pulse' : ''}`}
                    onClick={() => turn === 'green' && rolled && !vsBot && canMoveToken(green[ti], dice) && applyMove('green', ti, dice, red, green)}
                  >
                    {ti + 1}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Yards + Home */}
      <div className="grid-2">
        <div className="surface-subtle stack-sm" style={{ borderLeft: '4px solid #dc2626' }}>
          <strong style={{ fontSize: '0.86rem' }}>🔴 Red (You) — Home: {red.filter((x) => x === 24).length}/2</strong>
          <div className="row" style={{ gap: 8 }}>
            {red.map((rel, i) => (
              <button
                key={i}
                className={`btn btn-sm ${turn === 'red' && rolled && canMoveToken(rel, dice) ? 'btn-primary' : 'btn-secondary'}`}
                disabled={!(turn === 'red' && rolled && canMoveToken(rel, dice))}
                onClick={() => applyMove('red', i, dice, red, green)}
              >
                R{i + 1}: {rel === -1 ? 'Yard' : rel === 24 ? 'HOME' : `${rel}/24`}
              </button>
            ))}
          </div>
        </div>
        <div className="surface-subtle stack-sm" style={{ borderLeft: '4px solid #16a34a' }}>
          <strong style={{ fontSize: '0.86rem' }}>🟢 Green ({vsBot ? 'Bot' : 'P2'}) — Home: {green.filter((x) => x === 24).length}/2</strong>
          <div className="row" style={{ gap: 8 }}>
            {green.map((rel, i) => (
              <button
                key={i}
                className={`btn btn-sm ${turn === 'green' && rolled && !vsBot && canMoveToken(rel, dice) ? 'btn-primary' : 'btn-secondary'}`}
                disabled={!(turn === 'green' && rolled && !vsBot && canMoveToken(rel, dice))}
                onClick={() => applyMove('green', i, dice, red, green)}
              >
                G{i + 1}: {rel === -1 ? 'Yard' : rel === 24 ? 'HOME' : `${rel}/24`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="row-between" style={{ paddingTop: 4 }}>
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', flex: 1 }}>{msg}</span>
        <div className="row" style={{ gap: 8 }}>
          <button
            id="btn-ludo-roll"
            className="btn btn-primary"
            disabled={rolling || rolled || Boolean(winner) || (vsBot && turn === 'green')}
            onClick={rollDice}
          >
            <Dice5 size={18} /> {rolling ? '...' : `Roll (${dice})`}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={reset} aria-label="Reset Ludo">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. Memory Card Match (Brain Recall)
   ========================================================================== */
const EMOJI_PAIRS = ['📚', '🧪', '⚡', '🎯', '🚀', '🏆'];

function makeShuffledDeck() {
  return [...EMOJI_PAIRS, ...EMOJI_PAIRS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, idx) => ({ id: idx, emoji, flipped: false, matched: false }));
}

function MemoryMatchGame({ onWin }: { onWin: (label: string) => void }) {
  const [cards, setCards] = useState(makeShuffledDeck);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const flip = (id: number) => {
    if (picked.length === 2 || won) return;
    const card = cards[id];
    if (card.flipped || card.matched) return;
    const next = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, id];
    setCards(next);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextPicked;
      if (next[a].emoji === next[b].emoji) {
        const matchedDeck = next.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c));
        setCards(matchedDeck);
        setPicked([]);
        if (matchedDeck.every((c) => c.matched)) {
          setWon(true);
          playSoftChime();
          onWin('Memory Match');
        }
      } else {
        setTimeout(() => {
          setCards((cur) => cur.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c)));
          setPicked([]);
        }, 650);
      }
    }
  };

  const reset = () => {
    setCards(makeShuffledDeck());
    setPicked([]);
    setMoves(0);
    setWon(false);
  };

  return (
    <div className="surface stack-md" style={{ maxWidth: 420, margin: '0 auto', textAlign: 'center' }}>
      <div className="row-between">
        <h3>Memory Match</h3>
        <span className="tag tag-saffron">Moves: {moves}</span>
      </div>
      <div className="mem-grid">
        {cards.map((c) => (
          <button
            key={c.id}
            className={`mem-card ${c.flipped || c.matched ? 'open' : ''} ${c.matched ? 'matched' : ''}`}
            onClick={() => flip(c.id)}
          >
            {c.flipped || c.matched ? c.emoji : '?'}
          </button>
        ))}
      </div>
      <div className="row-between">
        <strong>{won ? `Finished in ${moves} moves! 🧠` : 'Match all 6 study pairs!'}</strong>
        <button className="btn btn-secondary btn-sm" onClick={reset}><RotateCcw size={14} /> Restart</button>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. Math Speed Blitz (60-Sec Mental Maths)
   ========================================================================== */
function makeMathQ() {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const a = Math.floor(Math.random() * (op === '×' ? 12 : 40)) + 3;
  const b = Math.floor(Math.random() * (op === '×' ? 12 : 30)) + 2;
  const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
  const opts = new Set([ans]);
  while (opts.size < 4) opts.add(ans + Math.floor(Math.random() * 14) - 7);
  return { text: `${a} ${op} ${b} = ?`, ans, options: Array.from(opts).sort(() => Math.random() - 0.5) };
}

function MathBlitzGame({ onWin }: { onWin: (label: string) => void }) {
  const [active, setActive] = useState(false);
  const [time, setTime] = useState(45);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [q, setQ] = useState(makeMathQ);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem('tb_math_best') || '0'));

  useEffect(() => {
    if (!active) return;
    if (time <= 0) {
      setActive(false);
      playSoftChime();
      if (score > best) {
        setBest(score);
        localStorage.setItem('tb_math_best', String(score));
      }
      if (score >= 3) onWin('Math Blitz');
      return;
    }
    const id = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [active, time, score, best, onWin]);

  const start = () => {
    setScore(0);
    setStreak(0);
    setTime(45);
    setQ(makeMathQ());
    setActive(true);
  };

  const answer = (val: number) => {
    if (!active) return;
    if (val === q.ans) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
    setQ(makeMathQ());
  };

  return (
    <div className="surface stack-md" style={{ maxWidth: 420, margin: '0 auto', textAlign: 'center' }}>
      <div className="row-between">
        <h3>Math Speed Blitz</h3>
        <span className="tag tag-green">Best: {best}</span>
      </div>
      {active ? (
        <>
          <div className="row-between">
            <span className="tag tag-saffron">⏱ {time}s</span>
            <span className="tag tag-blue">Score: {score} • 🔥{streak}</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.35rem', fontWeight: 700, padding: '18px 0' }}>
            {q.text}
          </div>
          <div className="grid-2">
            {q.options.map((opt) => (
              <button key={opt} className="btn btn-secondary" style={{ padding: 14, fontSize: '1.1rem' }} onClick={() => answer(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="stack-md" style={{ padding: '20px 0' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            {time === 0 ? `Time’s up! You solved ${score} questions! ⚡` : 'Solve as many mental maths problems as possible in 45 seconds.'}
          </p>
          <button className="btn btn-primary" style={{ alignSelf: 'center' }} onClick={start}>
            <Zap size={16} /> {time === 0 ? 'Play Again' : 'Start 45s Blitz'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   5. 2048 Slide Puzzle
   ========================================================================== */
function spawnTile(grid: number[]): number[] {
  const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
  if (!empty.length) return grid;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  const next = [...grid];
  next[pick] = Math.random() < 0.85 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { next: number[]; gained: number } {
  const nums = row.filter((x) => x !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i += 1) {
    if (nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i += 1;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { next: out, gained };
}

function Game2048({ onWin }: { onWin: (label: string) => void }) {
  const [grid, setGrid] = useState<number[]>(() => spawnTile(spawnTile(Array(16).fill(0))));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => Number(localStorage.getItem('tb_2048_best') || '0'));
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    let totalGain = 0;
    const g = [...grid];
    const getRow = (r: number) => g.slice(r * 4, r * 4 + 4);
    const setRow = (r: number, vals: number[]) => vals.forEach((v, c) => { g[r * 4 + c] = v; });
    const getCol = (c: number) => [0, 1, 2, 3].map((r) => g[r * 4 + c]);
    const setCol = (c: number, vals: number[]) => vals.forEach((v, r) => { g[r * 4 + c] = v; });

    for (let i = 0; i < 4; i += 1) {
      if (dir === 'left') {
        const res = slideRowLeft(getRow(i)); setRow(i, res.next); totalGain += res.gained;
      } else if (dir === 'right') {
        const res = slideRowLeft(getRow(i).reverse()); setRow(i, res.next.reverse()); totalGain += res.gained;
      } else if (dir === 'up') {
        const res = slideRowLeft(getCol(i)); setCol(i, res.next); totalGain += res.gained;
      } else {
        const res = slideRowLeft(getCol(i).reverse()); setCol(i, res.next.reverse()); totalGain += res.gained;
      }
    }

    if (g.join(',') !== grid.join(',')) {
      const nextGrid = spawnTile(g);
      setGrid(nextGrid);
      const nextScore = score + totalGain;
      setScore(nextScore);
      if (nextScore > best) {
        setBest(nextScore);
        localStorage.setItem('tb_2048_best', String(nextScore));
      }
      if (nextGrid.includes(2048)) {
        playSoftChime();
        onWin('2048 Puzzle');
      }
    }
  }, [best, grid, onWin, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move('left'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
      if (e.key === 'ArrowUp') { e.preventDefault(); move('up'); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const tileColor = (n: number) => {
    if (n === 0) return 'var(--bg-subtle)';
    if (n <= 4) return '#fef3c7';
    if (n <= 16) return '#fed7aa';
    if (n <= 64) return '#fca5a5';
    if (n <= 256) return '#6ee7b7';
    return '#38bdf8';
  };

  return (
    <div className="surface stack-md" style={{ maxWidth: 380, margin: '0 auto', textAlign: 'center' }}>
      <div className="row-between">
        <h3>2048 Number Puzzle</h3>
        <span className="tag tag-green">Score: {score} • Best: {best}</span>
      </div>
      <div
        className="g2048-grid"
        onTouchStart={(e) => { touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const dx = e.changedTouches[0].clientX - touchStart.current.x;
          const dy = e.changedTouches[0].clientY - touchStart.current.y;
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) move(dx > 0 ? 'right' : 'left');
          else if (Math.abs(dy) > 20) move(dy > 0 ? 'down' : 'up');
          touchStart.current = null;
        }}
      >
        {grid.map((val, i) => (
          <div key={i} className="g2048-cell" style={{ background: tileColor(val), color: val ? '#1c1b18' : 'transparent' }}>
            {val || '0'}
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => move('left')} aria-label="Slide Left"><ArrowLeft size={15} /></button>
        <button className="btn btn-secondary btn-sm" onClick={() => move('up')} aria-label="Slide Up"><ArrowUp size={15} /></button>
        <button className="btn btn-secondary btn-sm" onClick={() => move('down')} aria-label="Slide Down"><ArrowDown size={15} /></button>
        <button className="btn btn-secondary btn-sm" onClick={() => move('right')} aria-label="Slide Right"><ArrowRight size={15} /></button>
        <button className="btn btn-soft btn-sm" onClick={() => { setGrid(spawnTile(spawnTile(Array(16).fill(0)))); setScore(0); }}>
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   Main Mind Games Hub
   ========================================================================== */
export function GamesView({ onEarnXp }: GamesViewProps) {
  const [active, setActive] = useState<GameId>('hub');

  const handleWin = (name: string) => onEarnXp(5, name);

  const games: { id: GameId; title: string; sub: string; bg: string; icon: React.ReactNode }[] = [
    { id: 'tictactoe', title: 'Kaata-Zero (Tic-Tac-Toe)', sub: 'Smart Bot or 2-Player battle', bg: 'linear-gradient(135deg,#dc2626,#f97316)', icon: <Grid3x3 size={28} /> },
    { id: 'ludo', title: 'Mini Ludo (Red vs Green)', sub: 'Roll 6, capture & race HOME!', bg: 'linear-gradient(135deg,#15803d,#0d9488)', icon: <Dice5 size={28} /> },
    { id: 'memory', title: 'Memory Match', sub: 'Flip & sharpen recall speed', bg: 'linear-gradient(135deg,#0284c7,#1d4ed8)', icon: <Brain size={28} /> },
    { id: 'math', title: 'Math Speed Blitz', sub: '45s rapid mental maths', bg: 'linear-gradient(135deg,#b45309,#eab308)', icon: <Zap size={28} /> },
    { id: '2048', title: '2048 Slide Puzzle', sub: 'Merge tiles to reach 2048!', bg: 'linear-gradient(135deg,#be123c,#ec4899)', icon: <Hash size={28} /> },
  ];

  return (
    <div className="stack-lg">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="row-wrap" style={{ gap: 10 }}>
            <h1>Mind Games Zone</h1>
            <span className="tag tag-saffron"><Trophy size={12} /> Earn Study XP</span>
          </div>
          <p className="page-subtitle">Take smart 5-minute brain breaks with 5 classic games — Ludo, Kaata-Zero, Memory, Math Blitz & 2048!</p>
        </div>
        {active !== 'hub' && (
          <button className="btn btn-secondary btn-sm" onClick={() => setActive('hub')}>
            <ArrowLeft size={14} /> All 5 Games
          </button>
        )}
      </div>

      {active === 'hub' && (
        <div className="grid-3">
          {games.map((g) => (
            <button
              key={g.id}
              id={`game-card-${g.id}`}
              className="game-hub-card"
              style={{ background: g.bg }}
              onClick={() => setActive(g.id)}
            >
              <div style={{ opacity: 0.95 }}>{g.icon}</div>
              <div>
                <h3 style={{ color: '#fffdf8', fontSize: '1.08rem' }}>{g.title}</h3>
                <p style={{ color: 'rgba(255,253,248,0.88)', fontSize: '0.82rem', marginTop: 4 }}>{g.sub}</p>
              </div>
              <span className="tag" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', alignSelf: 'flex-start' }}>
                <Gamepad2 size={12} /> Play Now
              </span>
            </button>
          ))}
        </div>
      )}

      {active === 'tictactoe' && <TicTacToeGame onWin={handleWin} />}
      {active === 'ludo' && <MiniLudoGame onWin={handleWin} />}
      {active === 'memory' && <MemoryMatchGame onWin={handleWin} />}
      {active === 'math' && <MathBlitzGame onWin={handleWin} />}
      {active === '2048' && <Game2048 onWin={handleWin} />}
    </div>
  );
}
