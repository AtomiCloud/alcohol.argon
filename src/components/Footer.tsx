import Link from 'next/link';
import { useConfig } from '@/adapters/external/Provider';
import { useStakesOn } from '@/lib/features';
import { Send, Instagram, MessageSquare, Twitter, Mail } from 'lucide-react';
import { FaDiscord, FaWhatsapp, FaTiktok } from 'react-icons/fa';

export function Footer({ skin = false }: { skin?: boolean }) {
  const { common } = useConfig();
  const stakes = useStakesOn();
  const appName = common.app.name;
  const year = new Date().getFullYear();

  const socialLinks = [
    {
      name: 'WhatsApp',
      url: 'https://wa.me/message/BXGMZ4HV5M32K1',
      icon: FaWhatsapp,
    },
    {
      name: 'Telegram',
      url: 'https://t.me/lazytax',
      icon: Send,
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/lazytax.club/',
      icon: Instagram,
    },
    {
      name: 'TikTok',
      url: 'https://www.tiktok.com/@lazytaxclub',
      icon: FaTiktok,
    },
    {
      name: 'Reddit',
      url: 'https://www.reddit.com/user/ContactSensitive5524/',
      icon: MessageSquare,
    },
    {
      name: 'X (Twitter)',
      url: 'https://x.com/lazytaxclub',
      icon: Twitter,
    },
    {
      name: 'Discord',
      url: 'https://discord.gg/gaW49rPp',
      icon: FaDiscord,
    },
    {
      name: 'Email',
      url: 'mailto:support@lazytax.club',
      icon: Mail,
    },
  ];

  if (skin) {
    // The footer on the painted pages (src/styles/skin.css): the same words and links on paper.
    const main = [
      { href: '/?stay=true', label: 'Home' },
      { href: '/pricing', label: 'Pricing' },
      ...(stakes ? [{ href: '/charities', label: 'Charities' }] : []),
      { href: '/blog', label: 'Blog' },
      { href: '/research', label: 'Research' },
      { href: '/?stay=true#faq', label: 'FAQ' },
    ];
    const legal = [
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/legal/refund', label: 'Refunds' },
    ];
    return (
      <footer className="foot0">
        <b>{appName}</b>
        <p>
          DurianCloud LLC
          <br />
          2108 N Street, #15772
          <br />
          Sacramento, CA 95816, United States
        </p>
        <p className="cw">Connect with us</p>
        <ul className="soc">
          {socialLinks.map(s => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
                <s.icon aria-hidden />
                <span className="nm">{s.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p>
          <a href="mailto:support@lazytax.club">support@lazytax.club</a>
        </p>
        <nav aria-label="Footer navigation">
          <ul className="lk">
            {main.map(l => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <ul className="lk">
            {legal.map(l => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="cr">
          © {year} {appName}. All rights reserved.
          <br />
          Registered business in the United States
        </p>
      </footer>
    );
  }

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90">
      <div className="container mx-auto px-6 sm:px-8 py-10">
        <div className="space-y-8">
          {/* Company Info */}
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{appName}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">DurianCloud LLC</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">2108 N Street, #15772</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Sacramento, CA 95816, United States</p>
          </div>

          {/* Social Media & Contact */}
          <div className="text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-4">Connect with us</p>
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              {socialLinks.map(social => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  aria-label={social.name}
                >
                  <social.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{social.name}</span>
                </a>
              ))}
            </div>
            <div className="flex justify-center items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <a
                href="mailto:support@lazytax.club"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                support@lazytax.club
              </a>
            </div>
          </div>

          {/* Footer Links */}
          <nav aria-label="Footer navigation" className="text-center space-y-4">
            {/* Main Navigation */}
            <div>
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/?stay=true"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/pricing"
                  >
                    Pricing
                  </Link>
                </li>
                {stakes && (
                  <li>
                    <Link
                      className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                      href="/charities"
                    >
                      Charities
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/blog"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/research"
                  >
                    Research
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/?stay=true#faq"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal Links */}
            <div>
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/legal/privacy"
                  >
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/legal/terms"
                  >
                    Terms
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    href="/legal/refund"
                  >
                    Refunds
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          {/* Copyright */}
          <div className="text-center pt-6 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              © {year} {appName}. All rights reserved.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Registered business in the United States</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
