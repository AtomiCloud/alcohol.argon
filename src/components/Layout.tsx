import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useRouter();
  // Quest and friend invites are opened from a link on a phone: the page is the whole screen.
  if (pathname === '/c/[code]' || pathname === '/f/[code]') return <main>{children}</main>;
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
