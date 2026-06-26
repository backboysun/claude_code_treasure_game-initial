import { useState, useEffect } from 'react';
import { getScores, getLeaderboard, type ScoreEntry, type LeaderboardEntry } from '@/api/client';

interface Props {
  refreshKey: number;
}

export default function ScoreHistory({ refreshKey }: Props) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [tab, setTab] = useState<'mine' | 'leaderboard'>('mine');

  useEffect(() => {
    getScores().then(setScores).catch(() => {});
    getLeaderboard().then(setLeaderboard).catch(() => {});
  }, [refreshKey]);

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="w-full max-w-sm bg-amber-200/80 backdrop-blur-sm rounded-xl border-2 border-amber-400 shadow-lg overflow-hidden">
      <div className="flex border-b-2 border-amber-400">
        {(['mine', 'leaderboard'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? 'bg-amber-400 text-amber-900'
                : 'text-amber-700 hover:bg-amber-300/50'
            }`}
          >
            {t === 'mine' ? 'My Scores' : '🏆 Leaderboard'}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === 'mine' ? (
          scores.length === 0 ? (
            <p className="text-amber-600 text-sm text-center py-2">No games played yet!</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-amber-700 border-b border-amber-300">
                  <th className="text-left py-1">#</th>
                  <th className="text-right py-1">Score</th>
                  <th className="text-right py-1">Played</th>
                </tr>
              </thead>
              <tbody>
                {scores.map((s, i) => (
                  <tr key={i} className="border-b border-amber-200/60 last:border-0">
                    <td className="py-1 text-amber-600">{i + 1}</td>
                    <td className={`py-1 text-right font-semibold ${s.score >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {s.score >= 0 ? '+' : ''}${s.score}
                    </td>
                    <td className="py-1 text-right text-amber-600">{fmt(s.played_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : (
          leaderboard.length === 0 ? (
            <p className="text-amber-600 text-sm text-center py-2">No scores yet — be the first!</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-amber-700 border-b border-amber-300">
                  <th className="text-left py-1">#</th>
                  <th className="text-left py-1">Player</th>
                  <th className="text-right py-1">Best</th>
                  <th className="text-right py-1">Games</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((l, i) => (
                  <tr key={i} className="border-b border-amber-200/60 last:border-0">
                    <td className="py-1 text-amber-600">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                    <td className="py-1 text-amber-900 font-medium">{l.username}</td>
                    <td className={`py-1 text-right font-semibold ${l.best_score >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {l.best_score >= 0 ? '+' : ''}${l.best_score}
                    </td>
                    <td className="py-1 text-right text-amber-600">{l.games_played}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  );
}
