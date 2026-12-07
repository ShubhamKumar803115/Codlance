import { useEffect, useState } from 'react';

// Counts down to a SERVER deadline. `offset` = serverNow - Date.now() taken when the data was fetched,
// so a wrong browser clock cannot extend or shorten the contest. The server still enforces the deadline.
export default function Timer({ deadline, offset = 0, onEnd }) {
  const calc = () => +new Date(deadline) - (Date.now() + offset);
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => {
      const l = calc();
      setLeft(l);
      if (l <= 0) {
        clearInterval(t);
        onEnd && onEnd();
      }
    }, 500);
    return () => clearInterval(t);
  }, [deadline, offset]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = Math.max(0, Math.floor(left / 1000));
  const txt = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((x) => String(x).padStart(2, '0'))
    .join(':');
  return <span className={`font-mono text-2xl font-bold ${s < 300 ? 'text-red-600' : 'text-slate-900'}`}>{txt}</span>;
}
