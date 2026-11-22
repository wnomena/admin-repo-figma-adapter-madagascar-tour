import type { ReactNode } from "react";

export function Icon({
  children,
  className = "h-5 w-5",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      {children}
    </svg>
  );
}

export const icons = {
  route: (
    <Icon>
      <path
        d="M6 19c-2.2 0-3-1.2-3-2.5S4 14 6 14h12c2 0 3-1.2 3-2.5S20 9 18 9H8c-2 0-3-1.2-3-2.5S5.8 4 8 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="8" cy="4" r="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M18 19h.01" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </Icon>
  ),
  mail: (
    <Icon>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </Icon>
  ),
  legal: (
    <Icon>
      <path
        d="M7 3.75h7l4 4V20a1.25 1.25 0 0 1-1.25 1.25h-9.5A1.25 1.25 0 0 1 6 20V5a1.25 1.25 0 0 1 1-1.25Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M14 4v4h4M9 12h6M9 16h6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </Icon>
  ),
  plus: (
    <Icon className="h-4 w-4">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  ),
  search: (
    <Icon className="h-4 w-4">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Icon>
  ),
  edit: (
    <Icon className="h-4 w-4">
      <path
        d="m14 5 5 5M4 20l1.4-5.4L15.8 4.2a1.7 1.7 0 0 1 2.4 0l1.6 1.6a1.7 1.7 0 0 1 0 2.4L9.4 18.6 4 20Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Icon>
  ),
  trash: (
    <Icon className="h-4 w-4">
      <path
        d="M5 7h14M9 7V4h6v3m2 0-1 13H8L7 7m3 4v5m4-5v5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  ),
  close: (
    <Icon>
      <path
        d="m7 7 10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Icon>
  ),
  menu: (
    <Icon>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Icon>
  ),
};

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#963b28] text-white shadow-[0_7px_18px_rgba(150,59,40,0.24)]">
        <svg viewBox="0 0 32 32" aria-hidden="true" className="h-6 w-6" fill="none">
          <path
            d="M16 5v22M16 9c-3-4-7-3-8 1 4 2 6 2 8-1ZM16 14c4-4 8-2 8 2-4 2-6 1-8-2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span>
          <strong className="block text-[15px] leading-tight tracking-[-0.01em] text-[#2f1c17]">
            Madagascar Tours
          </strong>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a2847b]">
            Administration
          </span>
        </span>
      )}
    </div>
  );
}
