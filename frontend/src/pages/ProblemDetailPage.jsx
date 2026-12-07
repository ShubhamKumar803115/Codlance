import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import AppShell from '../components/AppShell';
import ProblemStatement from '../components/ProblemStatement';
import Workspace from '../components/Workspace';
import { ErrorBox, Loading } from '../components/ui';

export default function ProblemDetailPage() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api(`/problems/${slug}`)
      .then((d) => setP(d.problem))
      .catch((e) => setErr(e.message));
  }, [slug]);

  return (
    <AppShell title="Practice">
      <Link to="/problems" className="mb-3 inline-block text-sm text-slate-500 hover:underline dark:text-slate-400">
        ← All problems
      </Link>
      <ErrorBox msg={err} />
      {!p && !err && <Loading />}
      {p && (
        <div className="grid gap-4 xl:grid-cols-2">
          <ProblemStatement p={p} />
          <Workspace problem={p} />
        </div>
      )}
    </AppShell>
  );
}
