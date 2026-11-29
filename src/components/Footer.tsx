import { GetTogetherLogo } from './GetTogetherLogo';
import { StoreButtons, StorePlatform } from './StoreButtons';

interface FooterProps {
  onOpenInstall: (platform?: StorePlatform) => void;
}

export function Footer({ onOpenInstall }: FooterProps) {
  return (
    <footer className="bg-white border-t border-[#e9e1e2] py-12">
      <div className="max-w-[1200px] mx-auto px-5 md:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-8 border-b border-[#e9e1e2]">
          <div>
            <a href="#top" className="inline-flex items-center">
              <GetTogetherLogo variant="maroon" size="md" />
            </a>
            <p className="mt-2 text-xs text-[#5e5257]">
              Every Celebration, Together &middot; Muslim, Hindu, Christian &amp; Milestone Events
            </p>
          </div>

          <StoreButtons
            onSelectPlatform={(platform) => onOpenInstall(platform)}
            tone="light"
            showWeb
            compact
          />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5e5257]"
          >
            <a href="#traditions" className="hover:text-[#6d1220]">
              Traditions
            </a>
            <a href="#studio" className="hover:text-[#6d1220]">
              Card Studio
            </a>
            <a href="#app-experience" className="hover:text-[#6d1220]">
              App Preview
            </a>
            <a href="#vendors" className="hover:text-[#6d1220]">
              For Vendors
            </a>
            <a href="#plans" className="hover:text-[#6d1220]">
              Plans
            </a>
            <a href="#download" className="hover:text-[#6d1220]">
              Get The App
            </a>
          </nav>

          <div className="text-xs text-[#5e5257]">
            &copy; {new Date().getFullYear()} GetTogether by AppsNation
          </div>
        </div>
      </div>
    </footer>
  );
}
