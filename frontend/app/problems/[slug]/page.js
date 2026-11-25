'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import AppShell from '@/components/AppShell';
import ProblemStatement from '@/components/ProblemStatement';
import Workspace from '@/components/Workspace';
import { ErrorBox, Loading } from '@/components/ui';

export default function ProblemPage() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api(`/problems/${slug}`).then((d) => setP(d.problem)).catch((e) => setErr(e.message)); }, [slug]);
  return (
    <AppShell title="Practice">
      <Link href="/problems" className="mb-3 inline-block text-sm text-slate-500 hover:underline">← All problems</Link>
      <ErrorBox msg={err} />
      {!p && !err && <Loading />}
      {p && <div className="grid gap-4 xl:grid-cols-2"><ProblemStatement p={p} /><Workspace problem={p} /></div>}
    </AppShell>
  );
}
