import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Codlance - Code. Compete. Conquer.',
  description: 'Competitive programming and coding contest platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased"><AuthProvider>{children}</AuthProvider></body>
    </html>
  );
}
