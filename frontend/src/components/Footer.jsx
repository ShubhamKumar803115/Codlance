import { Link } from 'react-router-dom';
import Logo from './Logo';
import { LinkedInIcon, GitHubIcon, AppleIcon, GoogleIcon, EmailIcon, PhoneIcon, LocationIcon } from './Icons';

const SOCIAL_LINKS = [
  { href: 'https://linkedin.com/company/codlance', icon: LinkedInIcon, label: 'LinkedIn', color: 'hover:text-[#0A66C2]' },
  { href: 'https://github.com/ShubhamKumar803115', icon: GitHubIcon, label: 'GitHub', color: 'hover:text-white' },
  { href: 'https://apps.apple.com', icon: AppleIcon, label: 'Apple', color: 'hover:text-white' },
  { href: 'https://google.com', icon: GoogleIcon, label: 'Google', color: 'hover:text-white' },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand + Social icons */}
          <div>
            <Logo dark size={140} />
            <p className="mt-3 text-sm text-slate-400">
              A competitive programming platform to practise, compete, and conquer the leaderboard.
            </p>
            {/* Social icons */}
            <div className="mt-5 flex items-center gap-3">
              {SOCIAL_LINKS.map(({ href, icon: Icon, label, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-400 transition ${color}`}
                  aria-label={label}
                  title={label}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          {/* About the website */}
          <div>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">About Codlance</h4>
            <p className="text-sm leading-relaxed text-slate-400">
              Codlance is a competitive programming platform designed for developers of all skill levels. Practice 58+ curated problems, compete in timed coding contests, and track your progress with real-time judging in C, C++, Python, Java and JavaScript.
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Whether you're preparing for interviews, sharpening algorithms, or just love solving puzzles — Codlance is your arena.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Quick links</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/login" className="hover:text-white transition">Sign in</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create account</Link></li>
              <li><Link to="/problems" className="hover:text-white transition">Practice problems</Link></li>
              <li><Link to="/contests" className="hover:text-white transition">View contests</Link></li>
              <li><Link to="/leaderboard" className="hover:text-white transition">Leaderboard</Link></li>
            </ul>
          </div>

          {/* Contact + Email */}
          <div>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Contact us</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <EmailIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                <a href="mailto:support@codlance.com" className="hover:text-white transition">support@codlance.com</a>
              </li>
              <li className="flex items-start gap-2">
                <EmailIcon className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
                <a href="mailto:careers@codlance.com" className="hover:text-white transition">careers@codlance.com</a>
              </li>
              <li className="flex items-start gap-2">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2">
                <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>Bengaluru, India</span>
              </li>
            </ul>

            {/* Follow us call-to-action */}
            <div className="mt-5">
              <h4 className="mb-2 text-sm font-bold uppercase tracking-wider text-white">Follow us</h4>
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map(({ href, icon: Icon, label, color }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-slate-400 transition ${color}`}
                    aria-label={label}
                    title={label}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} Codlance. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>Code · Compete · Conquer</span>
            <span className="hidden sm:inline">·</span>
            <a href="mailto:support@codlance.com" className="hover:text-white transition">support@codlance.com</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
