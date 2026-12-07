import { useAuth } from '../context/AuthContext';

export default function Board({ rows, contest = false }) {
  const { user } = useAuth();
  const top = rows.slice(0, 3);
  return (
    <div>
      {top.length > 0 && (
        <div className="mb-5 flex items-end justify-center gap-3">
          {[1, 0, 2].filter((i) => top[i]).map((i) => (
            <div key={i} className={`card w-32 text-center ${i === 0 ? 'border-t-4 border-t-yellow-400 pb-8 pt-6' : 'pt-4'}`}>
              <div className="text-2xl">{['🥇', '🥈', '🥉'][i]}</div>
              <div className="truncate font-semibold dark:text-white">{top[i].name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{top[i].score} pts</div>
            </div>
          ))}
        </div>
      )}
      <div className="card overflow-x-auto p-0">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Rank</th>
              <th className="th">User</th>
              <th className="th">Score</th>
              <th className="th">Solved</th>
              {contest && <th className="th">Penalty</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.userId} className={user && r.userId === user.id ? 'bg-yellow-50 dark:bg-yellow-900/20 font-semibold' : ''}>
                <td className="td">{r.rank}</td>
                <td className="td">{r.name}</td>
                <td className="td">{r.score}</td>
                <td className="td">{r.solved}</td>
                {contest && <td className="td">{r.penalty} min</td>}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td className="td text-slate-500" colSpan={5}>
                  No ranked participants yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
