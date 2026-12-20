import { useEffect, useState } from 'react';
import {
  Shield,
  Home,
  Navigation,
  MapPin,
  Users,
  Radio,
  BellRing,
  CheckCircle2,
  X,
  AlertTriangle,
  PhoneCall,
  Calculator,
  Map,
} from 'lucide-react';
import AuthGate from './components/AuthGate';
import HomeTab from './components/HomeTab';
import TravelTab from './components/TravelTab';
import CommunityTab from './components/CommunityTab';
import SettingsTab from './components/SettingsTab';
import TrustedPortalTab from './components/TrustedPortalTab';
import CalculatorDisguise from './components/CalculatorDisguise';
import SafetyCardModal from './components/SafetyCardModal';
import MapConfigModal from './components/MapConfigModal';
import { INITIAL_REPORTS, INITIAL_SAFE_SPOTS, PUNE_CENTER } from './data/mockData';
import {
  loadStoredLogs,
  loadStoredReports,
  loadStoredUser,
  saveStoredLogs,
  saveStoredReports,
  saveStoredUser,
} from './utils/storage';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'travel', label: 'Travel Plan', icon: Navigation },
  { id: 'community', label: 'Community & Safe Spots', icon: MapPin },
  { id: 'settings', label: 'Contacts & Privacy', icon: Users },
  { id: 'portal', label: 'Trusted Portal', icon: Radio },
];

export default function App() {
  const [user, setUser] = useState(() => loadStoredUser());
  const [activeTab, setActiveTab] = useState('home');
  const [showSafetyCard, setShowSafetyCard] = useState(false);
  const [showSOSConfirm, setShowSOSConfirm] = useState(false);
  const [showMapConfig, setShowMapConfig] = useState(false);
  const [mapMode, setMapMode] = useState('default'); // 'default' ('Map Key') | 'osm' ('OSM Fallback') | 'google'
  const [googleMapsKey, setGoogleMapsKey] = useState(() => {
    try {
      return localStorage.getItem('safesignal_gmaps_key_v1') || '';
    } catch {
      return '';
    }
  });
  const [calculatorMode, setCalculatorMode] = useState(false);

  const [reports, setReports] = useState(() => loadStoredReports(INITIAL_REPORTS));
  const [safeSpots, setSafeSpots] = useState(INITIAL_SAFE_SPOTS);
  const [logs, setLogs] = useState(() => loadStoredLogs());
  const [toast, setToast] = useState(null);

  const [activeTrip, setActiveTrip] = useState(null);
  const [escalationState, setEscalationState] = useState('monitoring');
  const [batteryLevel, setBatteryLevel] = useState(82);
  const [smartSignals, setSmartSignals] = useState({ drift: false, longStop: false });
  const [liveCoords, setLiveCoords] = useState({ lat: PUNE_CENTER[0], lng: PUNE_CENTER[1] });

  useEffect(() => {
    if (!user || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {},
      { enableHighAccuracy: false, timeout: 4000 }
    );
  }, [user]);

  const pushLog = (title, tone = 'info') => {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      tone,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
    setLogs((prev) => {
      const next = [entry, ...prev].slice(0, 25);
      saveStoredLogs(next);
      return next;
    });
    setToast({ title, tone });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleAuthenticated = (authenticatedUser) => {
    saveStoredUser(authenticatedUser);
    setUser(authenticatedUser);
    setActiveTab('home');
    pushLog(
      `Signed in as ${authenticatedUser.fullName}. Normal PIN: ${authenticatedUser.normalPin} | Duress PIN: ${authenticatedUser.duressPin}`,
      'success'
    );
  };

  const handleStartTrip = (trip) => {
    setActiveTrip(trip);
    setEscalationState('monitoring');
    setSmartSignals({ drift: false, longStop: false });
    if (trip.origin) {
      setLiveCoords({ lat: trip.origin.lat, lng: trip.origin.lng });
    }
    pushLog(
      `Protected journey started: ${trip.originName} → ${trip.destName}. Share Token: ${trip.shareToken}`,
      'success'
    );
  };

  const handleEndTripSafe = () => {
    const hadDelay = escalationState !== 'monitoring';
    setActiveTrip(null);
    setEscalationState('monitoring');
    setSmartSignals({ drift: false, longStop: false });
    pushLog(
      hadDelay
        ? 'Late check-in completed — All-Clear sent to your 3 contacts.'
        : 'Arrival confirmed safely. Live location sharing paused.',
      'success'
    );
  };

  const handleStopAndWipeTrip = () => {
    setActiveTrip(null);
    setEscalationState('monitoring');
    setSmartSignals({ drift: false, longStop: false });
    pushLog('Journey stopped & active trip telemetry wiped.', 'info');
  };

  const handleExtendTrip = (extraMin) => {
    pushLog(`Check-in extended by +${extraMin} min using Normal PIN.`, 'info');
  };

  const handleInstantSOS = (sourceLabel) => {
    const names = user.contacts?.map((c) => c.name).join(', ');
    pushLog(
      `SOS DISPATCHED (${sourceLabel}) -> Notified ${names} with GPS (${liveCoords.lat.toFixed(
        4
      )}, ${liveCoords.lng.toFixed(4)}).`,
      'danger'
    );
  };

  const handleCovertSOS = ({ method, phrase, confidence }) => {
    const names = user.contacts?.map((c) => c.name).join(', ');
    pushLog(
      `SILENT COVERT SOS (${method}, ${confidence}%: "${phrase}") -> Alerted ${names} discreetly.`,
      'danger'
    );
  };

  const handleAdvanceGPS = (origin, destination) => {
    if (!origin || !destination) return;
    setLiveCoords((prev) => ({
      lat: prev.lat + (destination.lat - prev.lat) * 0.35,
      lng: prev.lng + (destination.lng - prev.lng) * 0.35,
    }));
    pushLog('Simulated GPS telemetry advanced along Pune route.', 'info');
  };

  const handleSimulateStage = (stage) => {
    setEscalationState(stage);
    const primary = user.contacts?.[0]?.name || 'Contact 1';
    if (stage === 'reminder') {
      pushLog('5-Minute Check-In Reminder sent to your device.', 'info');
    } else if (stage === 'first_delay') {
      pushLog(`Stage 1 Delay: ${primary} asked to call you and confirm status.`, 'warning');
    } else if (stage === 'second_delay') {
      pushLog('Stage 2 Delay: Escalated live search circle & trip details to ALL 3 contacts.', 'danger');
    }
  };

  const handlePrimaryContactDecision = (decision) => {
    if (decision === 'ok') {
      setEscalationState('monitoring');
      pushLog('Contact 1 confirmed user is OK. Escalation paused.', 'success');
    } else if (decision === 'wait10') {
      setEscalationState('monitoring');
      pushLog('Contact 1 granted +10 min grace window.', 'info');
    } else {
      setEscalationState('second_delay');
      pushLog('Contact 1 escalated immediately -> ALL 3 contacts alerted.', 'danger');
    }
  };

  const handleSimulateLowBattery = () => {
    setBatteryLevel(14);
    pushLog(
      `14% Battery Alert: Offline SMS breadcrumb prepared for ${user.contacts?.[0]?.name}.`,
      'warning'
    );
  };

  const handleToggleSmartSignal = (key) => {
    setSmartSignals((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (next.drift && next.longStop) {
        pushLog('Smart Journey: Route drift + unscheduled stop detected. Private check sent.', 'warning');
      }
      return next;
    });
  };

  const updateReportsList = (nextReports) => {
    setReports(nextReports);
    saveStoredReports(nextReports);
  };

  const handleAddReport = (rep) => {
    updateReportsList([rep, ...reports]);
    pushLog(`Anonymous report posted: ${rep.title}`, 'info');
  };

  const handleAddSafeSpot = (spot) => {
    setSafeSpots((prev) => [spot, ...prev]);
    pushLog(`Added 24h Safe Spot: ${spot.name}`, 'success');
  };

  const handleCorroborate = (id) => {
    updateReportsList(
      reports.map((r) => (r.id === id ? { ...r, sameHereCount: r.sameHereCount + 1 } : r))
    );
  };

  const handleMarkClear = (id) => {
    updateReportsList(
      reports.map((r) => {
        if (r.id !== id) return r;
        const nextClear = r.looksClearCount + 1;
        return {
          ...r,
          looksClearCount: nextClear,
          verification: nextClear >= 2 ? 'cleared' : r.verification,
          status: nextClear >= 2 ? 'Cleared' : r.status,
        };
      })
    );
    pushLog('Incident updated ("Looks clear now").', 'success');
  };

  const handleToggleVerify = (id) => {
    updateReportsList(
      reports.map((r) =>
        r.id === id
          ? { ...r, verification: r.verification === 'verified' ? 'unverified' : 'verified' }
          : r
      )
    );
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    saveStoredUser(updatedUser);
    try {
      localStorage.setItem('safesignal_registered_account_v1', JSON.stringify(updatedUser));
    } catch {
      // Ignore
    }
  };

  const handleDeleteAllData = () => {
    setActiveTrip(null);
    setLogs([]);
    saveStoredLogs([]);
    saveStoredUser(null);
    setUser(null);
  };

  const handleLogout = () => {
    saveStoredUser(null);
    setUser(null);
  };

  const handleApplyGoogleKey = (key) => {
    try {
      localStorage.setItem('safesignal_gmaps_key_v1', key);
    } catch {
      // Ignore
    }
    setGoogleMapsKey(key);
    setShowMapConfig(false);

    // Attempt loading Google Maps JS API; auto-fallback to OSM on failure
    if (window.google?.maps) {
      setMapMode('google');
      pushLog('Google Maps JS API active.', 'success');
      return;
    }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places`;
    script.async = true;
    window.gm_authFailure = () => {
      setMapMode('osm');
      pushLog('Google Maps key unauthorized — automatically switched to OpenStreetMap Fallback.', 'warning');
    };
    script.onload = () => {
      if (window.google?.maps) {
        setMapMode('google');
        pushLog('Google Maps JS API loaded successfully.', 'success');
      } else {
        setMapMode('osm');
        pushLog('OpenStreetMap Fallback active.', 'info');
      }
    };
    script.onerror = () => {
      setMapMode('osm');
      pushLog('Google Maps script blocked/offline — OpenStreetMap Fallback active.', 'warning');
    };
    document.head.appendChild(script);
  };

  const handleUseOsmFallback = () => {
    setMapMode('osm');
    setShowMapConfig(false);
    pushLog('Using OpenStreetMap Fallback via Leaflet.', 'info');
  };

  const escalationStageNum =
    escalationState === 'second_delay' ? 2 : escalationState === 'first_delay' ? 1 : 0;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#edf2ec] text-[#18231b]">
      {/* Misty Forest Background Image + Soft Sage Readability Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('./forest-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#f3f6f1]/82 via-[#edf2eb]/76 to-[#e6ede4]/86"
      />

      <div className="relative z-10">
        {!user ? (
          <AuthGate onAuthenticated={handleAuthenticated} />
        ) : (
          <>
            {/* Top Editorial Navigation Bar */}
            <header className="sticky top-0 z-30 border-b border-[#d5ded5] bg-white/88 backdrop-blur-md">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCalculatorMode(false);
                    setActiveTab('home');
                  }}
                  className="flex items-center gap-2.5 text-left"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2e4734] text-white">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-serif-display text-base font-bold text-[#18231b]">
                      SafeSignal
                    </span>
                    <p className="text-[11px] text-[#4f6152]">Forest-Calm Personal Safety</p>
                  </div>
                </button>

                {/* Desktop 5-Tab Navigation */}
                {!calculatorMode && (
                  <nav className="hidden items-center gap-1 rounded-2xl bg-[#f3f6f2] p-1 lg:flex">
                    {TABS.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'bg-white text-[#18231b] shadow-xs'
                              : 'text-[#4f6152] hover:text-[#18231b]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </nav>
                )}

                {/* Quick Safety Utilities (NO Hold-for-SOS, NO Fake Call; Includes Tap SOS & ERSS 112) */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowSOSConfirm(true)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#c63636] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#ab2b2b]"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Tap SOS
                  </button>

                  <a
                    href="tel:112"
                    onClick={(e) => {
                      if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                        e.preventDefault();
                        handleInstantSOS('ERSS 112 Direct Helpline');
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-1.5 text-xs font-bold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#2e4734]" />
                    112
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowMapConfig(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2]"
                  >
                    <Map className="h-3.5 w-3.5 text-[#2e4734]" />
                    <span className="hidden sm:inline">
                      {mapMode === 'google'
                        ? 'Google Maps'
                        : mapMode === 'osm'
                          ? 'OSM Fallback'
                          : 'Map Key'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCalculatorMode((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2]"
                  >
                    <Calculator className="h-3.5 w-3.5 text-[#2e4734]" />
                    <span className="hidden sm:inline">
                      {calculatorMode ? 'Exit Calculator' : 'Calculator Disguise'}
                    </span>
                  </button>
                </div>
              </div>
            </header>

            {/* Instant SOS Modal */}
            {showSOSConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101812]/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-3xl border border-[#dce4dc] bg-white p-5 shadow-2xl">
                  <h3 className="font-serif-display text-lg font-bold text-[#18231b]">
                    Send Emergency SOS Now?
                  </h3>
                  <p className="mt-1 text-xs text-[#4f6152]">
                    Notifies {user.contacts?.map((c) => c.name).join(', ')} immediately with your
                    live GPS ({liveCoords.lat.toFixed(4)}, {liveCoords.lng.toFixed(4)}).
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSOSConfirm(false);
                        handleInstantSOS('One-Tap Instant SOS');
                      }}
                      className="flex-1 rounded-xl bg-[#c63636] py-2.5 text-xs font-bold text-white hover:bg-[#ab2b2b]"
                    >
                      Send SOS Immediately
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSOSConfirm(false)}
                      className="rounded-xl border border-[#d5ded5] bg-white px-4 py-2.5 text-xs font-semibold text-[#18231b]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Toast Notification */}
            {toast && (
              <div className="fixed bottom-20 left-1/2 z-40 w-[92%] max-w-md -translate-x-1/2 lg:bottom-6">
                <div
                  className={`flex items-start justify-between gap-2 rounded-2xl border px-4 py-3 text-xs shadow-xl ${
                    toast.tone === 'danger'
                      ? 'border-[#f2c4c4] bg-[#fdf2f2] text-[#9f2323]'
                      : toast.tone === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-[#cde0ce] bg-white text-[#18231b]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {toast.tone === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2e4734]" />
                    ) : (
                      <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-[#c63636]" />
                    )}
                    <span className="font-medium">{toast.title}</span>
                  </div>
                  <button type="button" onClick={() => setToast(null)} className="text-[#5c6d5f]">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Main Page Content */}
            <main className="mx-auto max-w-7xl px-4 py-6 pb-24 lg:pb-10">
              {calculatorMode ? (
                <CalculatorDisguise
                  normalPin={user.normalPin}
                  duressPin={user.duressPin}
                  onUnlockNormal={() => {
                    setCalculatorMode(false);
                    pushLog('Calculator Disguise unlocked with Normal PIN.', 'info');
                  }}
                  onTriggerDuress={() => {
                    handleCovertSOS({
                      method: 'Calculator Disguise Duress PIN',
                      phrase: 'Decoy Wipe Executed',
                      confidence: 100,
                    });
                  }}
                />
              ) : (
                <>
                  {activeTab === 'home' && (
                    <HomeTab
                      user={user}
                      activeTrip={activeTrip}
                      escalationStage={escalationStageNum}
                      onGoToTravel={() => setActiveTab('travel')}
                      onGoToCommunity={() => setActiveTab('community')}
                      onGoToPrivacy={() => setActiveTab('settings')}
                      onOpenSafetyCard={() => setShowSafetyCard(true)}
                      onDial112={() => handleInstantSOS('ERSS 112 Helpline')}
                    />
                  )}
                  {activeTab === 'travel' && (
                    <TravelTab
                      user={user}
                      activeTrip={activeTrip}
                      onStartTrip={handleStartTrip}
                      onEndTripSafe={handleEndTripSafe}
                      onExtendTrip={handleExtendTrip}
                      onInstantSOS={handleInstantSOS}
                      onCovertSOS={handleCovertSOS}
                      onOpenCalculator={() => setCalculatorMode(true)}
                      onGoToSafeSpots={() => setActiveTab('community')}
                      onStopAndWipeTrip={handleStopAndWipeTrip}
                      onAdvanceGPS={handleAdvanceGPS}
                      onSimulateStage={handleSimulateStage}
                      escalationState={escalationState}
                      batteryLevel={batteryLevel}
                      onSimulateLowBattery={handleSimulateLowBattery}
                      smartSignals={smartSignals}
                      onToggleSmartSignal={handleToggleSmartSignal}
                      liveCoords={liveCoords}
                      safeSpots={safeSpots}
                      reports={reports}
                      mapMode={mapMode}
                      onOpenMapConfig={() => setShowMapConfig(true)}
                      onUpdateVoiceLanguage={(lang) =>
                        handleUpdateUser({ ...user, voiceLanguage: lang })
                      }
                    />
                  )}
                  {activeTab === 'community' && (
                    <CommunityTab
                      reports={reports}
                      safeSpots={safeSpots}
                      onAddReport={handleAddReport}
                      onAddSafeSpot={handleAddSafeSpot}
                      onCorroborate={handleCorroborate}
                      onMarkClear={handleMarkClear}
                      onToggleVerify={handleToggleVerify}
                    />
                  )}
                  {activeTab === 'settings' && (
                    <SettingsTab
                      user={user}
                      onUpdateUser={handleUpdateUser}
                      onSendTestAlert={(contact) =>
                        pushLog(
                          `Test ping sent to ${
                            contact?.name || user.contacts?.map((c) => c.name).join(', ')
                          }.`,
                          'success'
                        )
                      }
                      onDeleteAllData={handleDeleteAllData}
                      onLogout={handleLogout}
                    />
                  )}
                  {activeTab === 'portal' && (
                    <TrustedPortalTab
                      user={user}
                      activeTrip={activeTrip}
                      liveCoords={liveCoords}
                      batteryLevel={batteryLevel}
                      escalationState={escalationState}
                      onPrimaryContactDecision={handlePrimaryContactDecision}
                      logs={logs}
                    />
                  )}
                </>
              )}
            </main>

            {/* Mobile Bottom Navigation */}
            {!calculatorMode && (
              <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#d5ded5] bg-white/95 backdrop-blur-md lg:hidden">
                <div className="mx-auto grid max-w-lg grid-cols-5 px-1 py-1.5">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition ${
                          active ? 'text-[#2e4734]' : 'text-[#6c7d6f]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="truncate max-w-[68px]">{tab.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}

            {showSafetyCard && (
              <SafetyCardModal
                user={user}
                liveCoords={liveCoords}
                batteryLevel={batteryLevel}
                onClose={() => setShowSafetyCard(false)}
                onLogAction={(msg) => pushLog(msg, 'info')}
              />
            )}

            {showMapConfig && (
              <MapConfigModal
                currentKey={googleMapsKey}
                onApplyGoogleKey={handleApplyGoogleKey}
                onUseOsmFallback={handleUseOsmFallback}
                onClose={() => {
                  if (mapMode === 'default') setMapMode('osm');
                  setShowMapConfig(false);
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
