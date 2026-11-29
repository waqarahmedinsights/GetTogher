import { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data/languagesAndMedia';
import { EventLanguageCode } from '../types/appWorkspace';
import { GetTogetherLogo } from './GetTogetherLogo';

export type AppRoute = '/' | '/app' | '/vendor' | '/admin';

interface NavbarProps {
  currentRoute: AppRoute;
  isSignedUp: boolean;
  language?: EventLanguageCode;
  onChangeLanguage?: (lang: EventLanguageCode) => void;
  onNavigate: (route: AppRoute, hash?: string) => void;
  onOpenLogin: () => void;
  onOpenInstall: () => void;
}

export function Navbar({
  currentRoute,
  isSignedUp,
  language = 'en',
  onChangeLanguage,
  onNavigate,
  onOpenLogin,
  onOpenInstall,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (route: AppRoute, hash?: string) => {
    setMobileOpen(false);
    onNavigate(route, hash);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e8dfe0] gt-shadow-card">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick(isSignedUp ? '/app' : '/', isSignedUp ? undefined : '#top');
          }}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6d1220]"
        >
          <GetTogetherLogo variant="maroon" size="sm" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#5c5054]"
        >
          <a
            href="/#studio"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/', '#studio');
            }}
            className={`hover:text-[#6d1220] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              currentRoute === '/' ? 'text-[#1e1719] font-semibold' : ''
            }`}
          >
            Card Designs
          </a>
          <a
            href="/app"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/app');
            }}
            className={`hover:text-[#6d1220] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              currentRoute === '/app' ? 'text-[#6d1220] font-semibold underline' : ''
            }`}
          >
            Host &amp; Guest App
          </a>
          <a
            href="/vendor"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/vendor');
            }}
            className={`hover:text-[#6d1220] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              currentRoute === '/vendor' ? 'text-[#6d1220] font-semibold underline' : ''
            }`}
          >
            Vendor Portal
          </a>
          <a
            href="/#faq"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/', '#faq');
            }}
            className="hover:text-[#6d1220] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {onChangeLanguage && (
            <label className="hidden sm:inline-flex items-center gap-1 px-2.5 h-10 rounded-xl border border-[#e8dfe0] bg-[#faf6f4] text-xs font-semibold text-[#1e1719] shrink-0">
              <Globe className="w-3.5 h-3.5 text-[#6d1220] shrink-0" aria-hidden="true" />
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as EventLanguageCode)}
                aria-label="Select display language"
                className="bg-transparent focus:outline-none cursor-pointer pr-1 text-xs font-semibold text-[#1e1719]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={() => {
              if (currentRoute === '/app' || currentRoute === '/vendor') {
                onOpenInstall();
              } else if (isSignedUp) {
                handleLinkClick('/app');
              } else {
                onOpenLogin();
              }
            }}
            className="inline-flex items-center justify-center min-h-[40px] px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-maroon-gradient rounded-xl hover:brightness-110 transition-editorial whitespace-nowrap shrink-0 cursor-pointer gt-shadow-card gt-shimmer-btn gt-tactile focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d1220]"
          >
            {currentRoute === '/app' || currentRoute === '/vendor'
              ? 'Get Mobile App'
              : isSignedUp
              ? 'Open Dashboard'
              : 'Log In / Sign Up'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#e8dfe0] text-[#1e1719] hover:bg-[#faf6f4] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#e8dfe0] bg-white px-4 py-3 space-y-1">
          <a
            href="/#studio"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/', '#studio');
            }}
            className="flex items-center min-h-[44px] px-2 text-sm font-medium text-[#1e1719] hover:text-[#6d1220]"
          >
            Card Designs
          </a>
          <a
            href="/app"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/app');
            }}
            className="flex items-center min-h-[44px] px-2 text-sm font-semibold text-[#6d1220]"
          >
            Host &amp; Guest App
          </a>
          <a
            href="/vendor"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/vendor');
            }}
            className="flex items-center min-h-[44px] px-2 text-sm font-medium text-[#1e1719] hover:text-[#6d1220]"
          >
            Vendor Partner Portal
          </a>
          {onChangeLanguage && (
            <div className="pt-1 pb-1 flex items-center justify-between min-h-[44px] px-2">
              <span className="text-xs font-semibold text-[#5c5054]">Language</span>
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as EventLanguageCode)}
                aria-label="Mobile display language"
                className="px-3 py-1.5 rounded-lg border border-[#e8dfe0] bg-[#faf6f4] text-xs font-semibold"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="pt-2 pb-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (isSignedUp) {
                  handleLinkClick('/app');
                } else {
                  onOpenLogin();
                }
              }}
              className="w-full min-h-[46px] py-3 px-4 text-sm font-semibold text-white bg-maroon-gradient rounded-xl cursor-pointer"
            >
              {isSignedUp ? 'Open Dashboard' : 'Log In / Sign Up'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
