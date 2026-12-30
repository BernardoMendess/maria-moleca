interface BrandMarkProps {
  size?: 'header' | 'footer';
  align?: 'center' | 'left';
}

export function CrownIcon({ className = 'w-5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 18.5L2.5 7.2L10.8 12.2L18 3.5L25.2 12.2L33.5 7.2L31.5 18.5H4.5Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 21H29.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="18" cy="2.1" r="1.35" fill="currentColor" />
      <circle cx="2.5" cy="5.7" r="1.15" fill="currentColor" />
      <circle cx="33.5" cy="5.7" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function BrandMark({ size = 'header', align = 'center' }: BrandMarkProps) {
  const isFooter = size === 'footer';
  const alignmentClass = align === 'left' ? 'items-start text-left' : 'items-center text-center';

  return (
    <div className={`inline-flex flex-col ${alignmentClass} select-none`}>
      <CrownIcon
        className={`text-[#C6A15B] ${
          isFooter ? 'w-7 h-4.5 mb-1.5' : 'w-5 h-3 mb-0.5'
        }`}
      />
      <span
        style={{ fontFamily: 'var(--font-brand)' }}
        className={`text-[#C6A15B] font-semibold uppercase leading-none ${
          isFooter
            ? 'text-[20px] sm:text-[23px] tracking-[0.22em]'
            : 'text-[15px] sm:text-[18px] tracking-[0.2em]'
        }`}
      >
        MARIA MOLECA
      </span>
      <span
        className={`text-[#DEC38D]/85 uppercase font-normal leading-none ${
          isFooter
            ? 'text-[9.5px] tracking-[0.38em] mt-1.5'
            : 'text-[8px] sm:text-[8.5px] tracking-[0.34em] mt-1'
        }`}
      >
        MODA FEMININA
      </span>
    </div>
  );
}
