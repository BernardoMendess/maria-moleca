import { Instagram, MapPin } from 'lucide-react';
import { STORE_INFO } from '../config/store';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#141414] text-[#FAF9F7] border-t border-[#C6A15B]/25 mt-16 sm:mt-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center">
          <BrandMark size="footer" />
          <p
            style={{ fontFamily: 'var(--font-serif)' }}
            className="mt-4 text-[17px] sm:text-[19px] text-[#FAF9F7] italic font-normal"
          >
            “{STORE_INFO.taglinePrimary}”
          </p>
          <p className="mt-1.5 text-[13px] text-[#B8AFA3] tracking-[0.03em]">
            {STORE_INFO.taglineSecondary}
          </p>
        </div>

        {/* Gold hairline divider */}
        <div
          aria-hidden="true"
          className="my-8 sm:my-10 h-[1px] w-full bg-gradient-to-r from-transparent via-[#C6A15B]/35 to-transparent"
        />

        {/* Physical stores in Niterói */}
        <div>
          <p className="text-center text-[11px] uppercase tracking-[0.26em] text-[#C6A15B] font-medium mb-5">
            Nossas Lojas em Niterói
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {STORE_INFO.locations.map((location) => (
              <div
                key={location.name}
                className="rounded-[6px] border border-[#C6A15B]/22 bg-white/[0.03] px-5 py-4 flex items-start gap-3.5"
              >
                <span className="mt-0.5 w-8 h-8 rounded-full bg-[#C6A15B]/12 text-[#C6A15B] inline-flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#FAF9F7] tracking-[0.01em]">
                    {location.name}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#D0C8BC] leading-relaxed">
                    {location.address}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#9A9185]">
                    {location.neighborhood}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Instagram & discrete admin link */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C6A15B]/45 bg-[#C6A15B]/10 hover:bg-[#C6A15B]/20 text-[#DEC38D] px-5 py-2.5 text-[13.5px] font-medium tracking-[0.02em] transition-colors"
          >
            <Instagram className="w-4 h-4 text-[#C6A15B]" strokeWidth={1.75} />
            <span>{STORE_INFO.instagramHandle}</span>
          </a>

          <button
            type="button"
            onClick={onOpenAdmin}
            aria-haspopup="dialog"
            className="text-[12.5px] text-[#9A9185] hover:text-[#DEC38D] underline underline-offset-4 decoration-[#9A9185]/45 hover:decoration-[#DEC38D] transition-colors px-2 py-1.5 cursor-pointer"
          >
            Painel admin
          </button>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-white/10 text-center text-[11.5px] text-[#8E867B] tracking-[0.04em]">
          © {new Date().getFullYear()} Maria Moleca Moda Feminina · Niterói, RJ
        </div>
      </div>
    </footer>
  );
}
