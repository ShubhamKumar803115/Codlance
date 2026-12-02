import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center text-center p-4">
      <div>
        <h1 className="text-5xl font-extrabold grad-text">404</h1>
        <p className="my-3 text-slate-500">This page does not exist.</p>
        <Link to="/dashboard" className="btn-grad">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
