import Image from 'next/image';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { AuthSection } from './AuthSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useClaims } from '@/lib/auth/providers';
import { useStakesOn } from '@/lib/features';

const LINKS = [
  { href: '/why-lazytax', label: 'Why LazyTax' },
  { href: '/about', label: 'About' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
];

/** The phone menu: the same links as the bar. */
function MobileMenu({ stakes }: { stakes: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={8} className="w-56">
        <DropdownMenuLabel className="text-xs uppercase text-slate-500 dark:text-slate-400">Navigate</DropdownMenuLabel>
        {LINKS.map(l => (
          <DropdownMenuItem key={l.href} asChild>
            <Link href={l.href} className={l.href === '/why-lazytax' ? 'font-medium' : undefined}>
              {l.label}
            </Link>
          </DropdownMenuItem>
        ))}
        {stakes && (
          <DropdownMenuItem asChild>
            <Link href="/charities">Charities</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/#faq?stay=true">FAQs</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The bar on the painted pages (src/styles/skin.css): paper, the hand-drawn mark, raised paper Sign in. */
function SkinNavbar({ logoHref, stakes }: { logoHref: string; stakes: boolean }) {
  return (
    <header className="bar0">
      <div className="box">
        <Link href={logoHref} aria-label="LazyTax home">
          <img className="mk m0" src="/images/skin/mark0.webp" alt="LazyTax" width={118} height={31} />
          <img className="mk m1" src="/images/skin/mark1.webp" alt="LazyTax" width={118} height={31} />
        </Link>
        <span className="chip amb">Beta</span>
        <span className="grow" />
        <nav aria-label="Main">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} style={l.href === '/why-lazytax' ? { fontWeight: 700 } : undefined}>
              {l.label}
            </Link>
          ))}
          {stakes && <Link href="/charities">Charities</Link>}
        </nav>
        <span className="only-p">
          <MobileMenu stakes={stakes} />
        </span>
        <ThemeToggle />
        <AuthSection skin />
      </div>
    </header>
  );
}

export function Navbar({ skin = false }: { skin?: boolean }) {
  const [t, v] = useClaims();
  const stakes = useStakesOn();
  const isAuthed = t === 'ok' && v[0] && v[1]?.value.isAuthed;
  const logoHref = isAuthed ? '/app' : '/';

  if (skin) return <SkinNavbar logoHref={logoHref} stakes={stakes} />;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-6 sm:px-8 max-w-5xl">
        <div className="flex h-16 items-center justify-between">
          {/* Left Section: Logo */}
          <div className="flex items-center space-x-3">
            <Link href={logoHref} className="flex items-center space-x-3" aria-label="LazyTax home">
              <Image
                src="/logo-source.png"
                alt="LazyTax logo"
                width={120}
                height={28}
                priority
                className="h-8 md:h-7 lg:h-6 w-auto"
              />
            </Link>
            <Badge
              variant="secondary"
              className="uppercase tracking-wide text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-800"
              aria-label="Beta"
            >
              Beta
            </Badge>
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/why-lazytax"
              className="text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white font-semibold"
            >
              Why LazyTax
            </Link>
            <Link
              href="/about"
              className="text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
            >
              About
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
            >
              Pricing
            </Link>
            <Link
              href="/blog"
              className="text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
            >
              Blog
            </Link>
            {stakes && (
              <Link
                href="/charities"
                className="text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
              >
                Charities
              </Link>
            )}
            <ThemeToggle />
            <AuthSection />
          </div>

          {/* Mobile Right Section */}
          <div className="md:hidden flex items-center gap-2">
            <MobileMenu stakes={stakes} />
            <ThemeToggle />
            <AuthSection />
          </div>
        </div>
      </div>
    </nav>
  );
}
