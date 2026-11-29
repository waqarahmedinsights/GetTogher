import { useEffect, useRef, useState } from 'react';
import { AppWalkthroughReel, WalkthroughTargetRole } from './components/AppWalkthroughReel';
import { AppWorkspaceRole, AppWorkspaceView } from './components/AppWorkspaceView';
import { BackgroundMusicButton } from './components/BackgroundMusicButton';
import { EnvelopeVideoModal } from './components/EnvelopeVideoModal';
import { Footer } from './components/Footer';
import { HeroBannerSection } from './components/HeroBannerSection';
import { InstallModal, InstallModalTab } from './components/InstallModal';
import { InstantQrRsvpPage } from './components/InstantQrRsvpPage';
import { InvitationStudioSection } from './components/InvitationStudioSection';
import { JourneyAndFaqSection } from './components/JourneyAndFaqSection';
import { AppRoute, Navbar } from './components/Navbar';
import { LoggedInUser } from './components/ShareLoginModal';
import { StorePlatform } from './components/StoreButtons';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { TraditionsBannerSection } from './components/TraditionsBannerSection';
import { TrendingMasonryGallery } from './components/TrendingMasonryGallery';
import { VendorPortalView } from './components/VendorPortalView';
import { ShareViaQrCardMeta } from './components/ShareViaQrModal';
import { CardDesign } from './data/cardCatalog';
import { EventLanguageCode } from './types/appWorkspace';
import { VENUE_LOCATION_PRESETS } from './types/cardStudio';
import { celebrationAudio } from './utils/celebrationAudio';

interface QrRsvpRouteState {
  eventCode: string;
  qrToken?: string;
  passTier?: string;
  initialMeta: Partial<ShareViaQrCardMeta>;
}

function extractInviteCodeFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/^\/e\/([^/?#]+)/i);
  if (pathMatch?.[1]) return decodeURIComponent(pathMatch[1]).trim();
  const params = new URLSearchParams(window.location.search);
  const paramCode = params.get('invite') || params.get('code');
  return paramCode ? paramCode.trim() : null;
}

function extractQrRsvpFromLocation(): QrRsvpRouteState | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const codeFromPath = extractInviteCodeFromLocation();
  const hasExplicitRsvp = params.get('rsvp') === '1';
  let hasStoredUser = false;
  try {
    hasStoredUser = Boolean(window.localStorage.getItem('gt_logged_in_user'));
  } catch {
    hasStoredUser = false;
  }
  if (!codeFromPath) return null;
  if (!hasExplicitRsvp && hasStoredUser) return null;
  return {
    eventCode: codeFromPath.toUpperCase(),
    qrToken: params.get('qr') || undefined,
    passTier: params.get('pass') || undefined,
    initialMeta: {
      tradition: params.get('t') || undefined,
      couple: params.get('c') || undefined,
      date: params.get('d') || undefined,
      venue: params.get('v') || undefined,
    },
  };
}

function resolvePathRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/admin') || pathname.startsWith('/addmin')) return '/admin';
  if (pathname.startsWith('/vendor')) return '/vendor';
  if (pathname.startsWith('/app') || pathname.startsWith('/e/')) return '/app';
  return '/';
}

export default function App() {
  const [loggedInUser, setLoggedInUser] = useState<LoggedInUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem('gt_logged_in_user');
      return saved ? (JSON.parse(saved) as LoggedInUser) : null;
    } catch {
      return null;
    }
  });

  const [vendorUser, setVendorUser] = useState<LoggedInUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem('gt_vendor_user');
      return saved ? (JSON.parse(saved) as LoggedInUser) : null;
    } catch {
      return null;
    }
  });

  const [deepLinkedInviteCode] = useState<string | null>(() => extractInviteCodeFromLocation());
  const [qrRsvpRoute, setQrRsvpRoute] = useState<QrRsvpRouteState | null>(() =>
    extractQrRsvpFromLocation()
  );

  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return '/';
    const inviteCode = extractInviteCodeFromLocation();
    if (inviteCode) return '/app';
    const resolved = resolvePathRoute(window.location.pathname);
    try {
      const saved = window.localStorage.getItem('gt_logged_in_user');
      if (saved && resolved === '/') return '/app';
    } catch {
      // ignore storage errors
    }
    return resolved;
  });

  const [appRole, setAppRole] = useState<AppWorkspaceRole>(() =>
    extractInviteCodeFromLocation() ? 'guest' : 'host'
  );
  const [installOpen, setInstallOpen] = useState(false);
  const [installPlatform, setInstallPlatform] = useState<InstallModalTab>('signup');
  const [signupReason, setSignupReason] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [language, setLanguage] = useState<EventLanguageCode>('en');
  const [studioSelectedCard, setStudioSelectedCard] = useState<CardDesign | null>(null);
  const [landingStoryCard, setLandingStoryCard] = useState<CardDesign | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onPop = () => {
      setRoute(resolvePathRoute(window.location.pathname));
      setQrRsvpRoute(extractQrRsvpFromLocation());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateTo = (nextRoute: AppRoute, hash?: string) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const targetUrl = hash ? `${nextRoute}${hash}` : nextRoute;
      window.history.pushState({}, '', targetUrl);
      if (hash) {
        window.setTimeout(() => {
          const el = document.querySelector(hash);
          el?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const openInstallFor = (platform: StorePlatform = 'ios') => {
    pendingActionRef.current = null;
    setSignupReason(null);
    setInstallPlatform(platform);
    setInstallOpen(true);
  };

  const openLoginModal = (
    reason = 'Sign in with Google or mobile number + OTP to open your Host & Guest Dashboard'
  ) => {
    pendingActionRef.current = () => navigateTo('/app');
    setSignupReason(reason);
    setInstallPlatform('signup');
    setInstallOpen(true);
  };

  const requireAppSignup = (reason: string, onUnlocked?: () => void) => {
    if (loggedInUser) {
      if (onUnlocked) {
        onUnlocked();
      } else {
        navigateTo('/app');
      }
      return;
    }
    pendingActionRef.current = onUnlocked ?? (() => navigateTo('/app'));
    setSignupReason(reason);
    setInstallPlatform('signup');
    setInstallOpen(true);
  };

  const handleSignupSuccess = (user: LoggedInUser) => {
    setLoggedInUser(user);
    try {
      window.localStorage.setItem('gt_logged_in_user', JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
    setSignupReason(null);
    setInstallOpen(false);
    const queued = pendingActionRef.current;
    pendingActionRef.current = null;
    if (queued) {
      window.setTimeout(() => queued(), 40);
    } else {
      navigateTo('/app');
    }
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    try {
      window.localStorage.removeItem('gt_logged_in_user');
    } catch {
      // ignore storage errors
    }
  };

  const handleVendorLogin = (user: LoggedInUser) => {
    setVendorUser(user);
    try {
      window.localStorage.setItem('gt_vendor_user', JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
  };

  const handleVendorLogout = () => {
    setVendorUser(null);
    try {
      window.localStorage.removeItem('gt_vendor_user');
    } catch {
      // ignore storage errors
    }
  };

  const handleOpenRoleInApp = (targetRole: WalkthroughTargetRole) => {
    if (targetRole === 'provider') {
      navigateTo('/vendor');
      return;
    }
    setAppRole(targetRole);
    navigateTo('/app');
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      celebrationAudio.stop();
      setMusicPlaying(false);
    } else {
      const started = celebrationAudio.start();
      setMusicPlaying(started);
    }
  };

  useEffect(() => {
    return () => {
      celebrationAudio.stop();
    };
  }, []);

  // Once signed in as a family/host user, visiting '/' routes straight into Dashboard (/app).
  // Super Admin (/admin, /addmin) & Vendor Portal (/vendor) remain completely isolated.
  const effectiveRoute: AppRoute = loggedInUser && route === '/' ? '/app' : route;

  if (qrRsvpRoute) {
    return (
      <InstantQrRsvpPage
        eventCode={qrRsvpRoute.eventCode}
        initialMeta={qrRsvpRoute.initialMeta}
        qrToken={qrRsvpRoute.qrToken}
        passTier={qrRsvpRoute.passTier}
        onBackToApp={() => {
          setQrRsvpRoute(null);
          navigateTo(loggedInUser ? '/app' : '/');
        }}
        onOpenDashboard={() => {
          setQrRsvpRoute(null);
          setAppRole('guest');
          navigateTo('/app');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e1719]">
      <div className={effectiveRoute === '/app' || effectiveRoute === '/vendor' ? 'hidden md:block' : ''}>
        <Navbar
          currentRoute={effectiveRoute}
          isSignedUp={Boolean(loggedInUser)}
          language={language}
          onChangeLanguage={setLanguage}
          onNavigate={navigateTo}
          onOpenLogin={() => openLoginModal()}
          onOpenInstall={() => openInstallFor('ios')}
        />
      </div>

      {effectiveRoute === '/app' ? (
        <main className="flex-1">
          <AppWorkspaceView
            loggedInUser={loggedInUser}
            initialRole={appRole}
            deepLinkedInviteCode={deepLinkedInviteCode}
            onLoginSuccess={handleSignupSuccess}
            onLogout={handleLogout}
            onOpenVendorPortal={() => navigateTo('/vendor')}
            onOpenInstallInstructions={() => openInstallFor('ios')}
          />
        </main>
      ) : effectiveRoute === '/vendor' ? (
        <main className="flex-1">
          <VendorPortalView
            vendorUser={vendorUser}
            onVendorLogin={handleVendorLogin}
            onVendorLogout={handleVendorLogout}
            onSwitchToHostApp={() => navigateTo('/app')}
            onOpenInstallInstructions={() => openInstallFor('ios')}
          />
        </main>
      ) : effectiveRoute === '/admin' ? (
        <main className="flex-1">
          <SuperAdminDashboard
            onNavigateLanding={() => navigateTo('/')}
            onNavigateApp={() => navigateTo('/app')}
          />
        </main>
      ) : (
        <>
          <main className="flex-1 pb-16 md:pb-0">
            <HeroBannerSection
              language={language}
              onOpenInstall={openInstallFor}
              onOpenLogin={() => openLoginModal()}
            />
            <TrendingMasonryGallery
              language={language}
              onSelectCardForStudio={(card) => {
                setStudioSelectedCard(card);
                document.querySelector('#studio')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenEnvelopePreview={(card) => setLandingStoryCard(card)}
            />
            <TraditionsBannerSection language={language} onChangeLanguage={setLanguage} />
            <InvitationStudioSection
              musicPlaying={musicPlaying}
              onToggleMusic={toggleMusic}
              loggedInUser={loggedInUser}
              externalSelectedCard={studioSelectedCard}
              onRequireAppSignup={requireAppSignup}
            />
            <AppWalkthroughReel
              isSignedUp={Boolean(loggedInUser)}
              onOpenRoleInApp={handleOpenRoleInApp}
              onRequireAppSignup={(reason, onUnlocked) => {
                if (reason.toLowerCase().includes('partner') || reason.toLowerCase().includes('provider')) {
                  navigateTo('/vendor');
                  return;
                }
                requireAppSignup(reason, onUnlocked);
              }}
            />
            <JourneyAndFaqSection onOpenInstall={openInstallFor} />
          </main>
          <Footer onOpenInstall={openInstallFor} />

          {/* Mobile Quick Switcher on Landing */}
          <nav
            aria-label="Mobile quick actions"
            className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#e8dfe0] gt-shadow-float pb-safe grid grid-cols-3 h-14"
          >
            <a
              href="#studio"
              className="flex items-center justify-center text-xs font-semibold text-[#5c5054] hover:text-[#6d1220] gt-tactile"
            >
              Designs
            </a>
            <button
              type="button"
              onClick={() => navigateTo('/app')}
              className="flex items-center justify-center text-xs font-bold text-white bg-maroon-gradient m-1.5 rounded-xl cursor-pointer gt-shimmer-btn gt-tactile gt-shadow-card"
            >
              Host / Guest Login
            </button>
            <button
              type="button"
              onClick={() => navigateTo('/vendor')}
              className="flex items-center justify-center text-xs font-semibold text-[#5c5054] hover:text-[#6d1220] cursor-pointer gt-tactile"
            >
              Vendor Portal
            </button>
          </nav>
        </>
      )}

      {effectiveRoute === '/' && (
        <BackgroundMusicButton isPlaying={musicPlaying} onToggle={toggleMusic} />
      )}

      {landingStoryCard && (
        <EnvelopeVideoModal
          open={Boolean(landingStoryCard)}
          card={landingStoryCard}
          details={{
            couple: landingStoryCard.defaultCouple,
            date: landingStoryCard.defaultDate,
            venue: landingStoryCard.defaultVenue,
            wording: landingStoryCard.invitationWording,
            dressCode: landingStoryCard.dressCode,
            customBgUrl: landingStoryCard.canvasImage,
            mapLocation:
              VENUE_LOCATION_PRESETS.find((p) =>
                landingStoryCard.defaultVenue.toLowerCase().includes(p.city.toLowerCase())
              ) ?? VENUE_LOCATION_PRESETS[0],
            events: [
              { id: 'ev-1', title: 'Welcome & Greeting', time: '6:30 PM', note: 'Main Courtyard Gate A' },
              { id: 'ev-2', title: 'Main Ceremony', time: '7:30 PM', note: 'Grand Crystal Hall' },
              { id: 'ev-3', title: 'Celebration Dinner', time: '9:00 PM', note: 'Garden Pavilion' },
            ],
          }}
          musicPlaying={musicPlaying}
          onToggleMusic={toggleMusic}
          onOpenWebview={() => {
            const chosen = landingStoryCard;
            setLandingStoryCard(null);
            setStudioSelectedCard(chosen);
            document.querySelector('#studio')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onClose={() => setLandingStoryCard(null)}
        />
      )}

      <InstallModal
        open={installOpen}
        initialPlatform={installPlatform}
        signupReason={signupReason}
        signedUpUser={loggedInUser}
        onSignupSuccess={handleSignupSuccess}
        onLogout={handleLogout}
        onClose={() => setInstallOpen(false)}
      />
    </div>
  );
}
