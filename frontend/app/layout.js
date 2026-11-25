import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import Providers from './providers';

export const metadata = {
  title: 'Codlance - Code. Compete. Conquer.',
  description: 'Competitive programming and coding contest platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased"><Providers><ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider></Providers></body>
    </html>
  );
}
