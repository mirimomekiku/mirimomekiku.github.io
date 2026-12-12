import { useId } from "react";

/** Inline marks for the brand screen: the Checkpoint card fan, . */

export function CheckpointFan({ className }: { className?: string }) {
  /* unique gradient ids: this mark is rendered on two screens, and a hidden copy would otherwise own the shared ids */
  const uid = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="55 0 900 1024" role="img" aria-label="Checkpoint mark: a fan of three cards">
      <defs>
        <linearGradient id={`bm-indigo-${uid}`} x2="1" y2="1"><stop stopColor="#8079bc" /><stop offset="1" stopColor="#463c9a" /></linearGradient>
        <linearGradient id={`bm-green-${uid}`} x2="1" y2="1"><stop stopColor="#6cc490" /><stop offset=".55" stopColor="#00a859" /><stop offset="1" stopColor="#009148" /></linearGradient>
        <linearGradient id={`bm-magenta-${uid}`} x2="1" y2="1"><stop stopColor="#f27bb0" /><stop offset=".55" stopColor="#e8008c" /><stop offset="1" stopColor="#d2148f" /></linearGradient>
      </defs>
      <g className="fan-card c3" transform="translate(587 643) rotate(45)">
        <rect x="-209" y="-289.5" width="418" height="579" rx="36" fill={`url(#bm-indigo-${uid})`} stroke="var(--knock)" strokeWidth="26" />
        <g fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"><circle cx="123" cy="-202" r="49.5" /><path d="m104-221 38 38m0-38-38 38" transform="rotate(-45 123 -202)" /></g>
      </g>
      <g className="fan-card c2" transform="translate(513 475) rotate(15)">
        <rect x="-209" y="-289.5" width="418" height="579" rx="36" fill={`url(#bm-green-${uid})`} stroke="var(--knock)" strokeWidth="26" />
        <g fill="none" stroke="#fff" strokeWidth="11" strokeLinejoin="round"><circle cx="123" cy="-201" r="61" /><path d="m123-230 28 52H95Z" transform="rotate(-15 123 -201)" /></g>
      </g>
      <g className="fan-card c1" transform="translate(363 366) rotate(-15)">
        <rect x="-209" y="-289.5" width="418" height="579" rx="36" fill={`url(#bm-magenta-${uid})`} stroke="var(--knock)" strokeWidth="26" />
        <g fill="none" stroke="#fff" strokeWidth="24"><circle r="128" /><rect x="-64" y="-64" width="128" height="128" rx="26" transform="rotate(15)" /></g>
      </g>
    </svg>
  );
}
