import { type ReactNode, useState } from 'react';
import { ArrowRight, Rocket } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

/**
 * A raised paper button that leaves the page (sign in, the app, checkout). It shows a spinner
 * once tapped, so a second tap does nothing. icons adds the rocket and arrow of the main actions.
 */
export function GoButton({
  children,
  href = '/api/logto/sign-in',
  onClick,
  two,
  sm,
  icons,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  two?: boolean;
  sm?: boolean;
  icons?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={`btn${two ? ' two' : ''}${sm ? ' sm' : ''}`}
      disabled={busy}
      aria-busy={busy}
      onClick={() => {
        setBusy(true);
        if (onClick) onClick();
        else window.location.assign(href);
      }}
    >
      {busy ? <Spinner size="sm" variant="rays" /> : icons && <Rocket size={19} aria-hidden />}
      {children}
      {icons && <ArrowRight size={18} aria-hidden />}
    </button>
  );
}
