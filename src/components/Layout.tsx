import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

// The pages people see before they sign in wear the painted skin (src/styles/skin.css).
const SKIN = new Set(['/', '/pricing', '/why-lazytax', '/about']);

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useRouter();
  // Quest and friend invites are opened from a link on a phone: the page is the whole screen.
  if (pathname === '/c/[code]' || pathname === '/f/[code]') return <main className="skin">{children}</main>;
  if (SKIN.has(pathname)) {
    return (
      <div className="skin">
        <Navbar skin />
        <main>{children}</main>
        <Footer skin />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
