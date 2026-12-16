// Shared frosted-glass header and footer (owner: A). Change links here when the task is known.
import Link from "next/link";
import { MascotIcon } from "./Mascot";

export function SiteNav() {
  return (
    <header className="snav-wrap">
      <nav className="snav glass">
        <Link href="/" className="snav-brand"><MascotIcon size={36} /><span>Techy Buddy</span></Link>
        <div className="snav-links">
          <Link href="/#features">Features</Link>
          <Link href="/#how">How it works</Link>
        </div>
        <Link href="/#start" className="snav-cta">Get started →</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="sfoot">
      <div className="sfoot-row"><span>Techy Buddy · 2026</span></div>
    </footer>
  );
}
