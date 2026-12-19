import { useEffect, useState } from 'react';
import {
  Shield,
  Navigation,
  Map,
  Users,
  WifiOff,
  Settings,
  Presentation,
  BellRing,
  CheckCircle2,
  X,
  Activity,
  AlertTriangle,
  PhoneCall,
  Calculator,
} from 'lucide-react';
import AuthGate from './components/AuthGate';
import TravelTab from './components/TravelTab';
import MapTab from './components/MapTab';
import CommunityTab from './components/CommunityTab';
import OfflineTab from './components/OfflineTab';
import SettingsTab from './components/SettingsTab';
import CalculatorDisguise from './components/CalculatorDisguise';
import PitchDeckModal from './components/PitchDeckModal';
import { INITIAL_REPORTS, VASHI_HOME_PRESETS } from './data/mockData';
import {
  loadStoredLogs,
  loadStoredReports,
  loadStoredUser,
  saveStoredLogs,
  saveStoredReports,
  saveStoredUser,
} from './utils/storage';

const TABS = [
  { id: 'travel', label: 'Plan & Travel', icon: Navigation },
  { id: 'map', label: 'Vashi Map', icon: Map },
  { id: 'community', label: 'Reports', icon: Users },
  { id: 'offline', label: 'Offline / 112', icon: WifiOff },
  { id: 'settings', label: 'Contacts & PIN', icon: Settings },
];

export default function App() {
  const [user, setUser] = useState(() => loadStoredUser());
  const [activeTab, setActiveTab] = useState('travel');
  const [showPitchDeck, setShowPitchDeck] = useState(false);
  const [showLogDrawer, setShowLogDrawer] = useState(false);
  const [showSOSConfirm, setShowSOSConfirm] = useState(false);
  const [calculatorMode, setCalculatorMode] = useState(false);

  const [reports, setReports] = useState(() => loadStoredReports(INITIAL_REPORTS));
  const [logs, setLogs] = useState(() => loadStoredLogs());
  const [toast, setToast] = useState(null);

  const [activeTrip, setActiveTrip] = useState(null);
  const [escalationState, setEscalationState] = useState('monitoring');
  const [batteryLevel, setBatteryLevel] = useState(78);
  const [smartSignals, setSmartSignals] = useState({ drift: false, longStop: false });
  const [liveCoords, setLiveCoords] = useState({ lat: 19.0751, lng: 72.9917 });
  const [homeLocation, setHomeLocation] = useState(VASHI_HOME_PRESETS[0]);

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
    pushLog(
      `Welcome ${authenticatedUser.fullName}. Primary + 2 contacts verified & cached offline.`,
      'success'
    );
  };

  const handleStartTrip = (trip) => {
    setActiveTrip(trip);
    setEscalationState('monitoring');
    setSmartSignals({ drift: false, longStop: false });
    pushLog(
      `Protected journey started to ${trip.destination}. Watchdog active (1st ${trip.firstClock}, All ${trip.allClock}).`,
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
        : 'Safe arrival confirmed. Live location sharing paused.',
      'success'
    );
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

  const handleSimulateStage = (stage) => {
    setEscalationState(stage);
    const primary = user.contacts?.[0]?.name || 'Emergency Contact 1';
    if (stage === 'reminder') {
      pushLog('5-Minute Check-In Reminder sent to your device.', 'info');
    } else if (stage === 'first_delay') {
      pushLog(`1st Delay: ${primary} prompted to call you and confirm status.`, 'warning');
    } else if (stage === 'second_delay') {
      pushLog('2nd Delay: Escalated live location & trip details to ALL 3 contacts.', 'danger');
    }
  };

  const handlePrimaryContactDecision = (decision) => {
    if (decision === 'ok') {
      setEscalationState('monitoring');
      pushLog('Primary contact confirmed you are OK. Escalation paused.', 'success');
    } else if (decision === 'wait10') {
      setEscalationState('monitoring');
      pushLog('Primary contact granted +10 min grace window.', 'info');
    } else {
      setEscalationState('second_delay');
      pushLog('Primary contact escalated immediately -> ALL 3 contacts alerted.', 'danger');
    }
  };

  const handleSimulateLowBattery = () => {
    setBatteryLevel(15);
    pushLog(
      `15% Battery: Automated SMS breadcrumb queued for ${user.contacts?.[0]?.name}.`,
      'warning'
    );
  };

  const handleToggleSmartSignal = (key) => {
    if (key === 'reset') {
      setSmartSignals({ drift: false, longStop: false });
      return;
    }
    setSmartSignals((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (next.drift && next.longStop) {
        pushLog('Smart Journey: 2 signals detected. Private check triggered.', 'warning');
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
    pushLog(`Anonymous report published for ${rep.area}.`, 'info');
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
          status: nextClear >= 2 ? 'Cleared' : r.status,
        };
      })
    );
    pushLog('Incident status updated ("Looks clear now").', 'success');
  };

  const handleVerifyTrusted = (id) => {
    updateReportsList(
      reports.map((r) => (r.id === id ? { ...r, verification: 'Campus Security Verified' } : r))
    );
    pushLog('Report verified by Trusted Community Network partner.', 'success');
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

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#edf2ec] text-[#18231b]">
      {/* Misty Forest Background Image + Soft Sage-Light Readability Veil */}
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
          <>
            <AuthGate
              onAuthenticated={handleAuthenticated}
              onOpenPitchDeck={() => setShowPitchDeck(true)}
            />
            {showPitchDeck && <PitchDeckModal onClose={() => setShowPitchDeck(false)} />}
          </>
        ) : (
          <>
            {/* Top Editorial Navigation Bar */}
            <header className="sticky top-0 z-30 border-b border-[#d5ded5] bg-white/85 backdrop-blur-md">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2e4734] text-white">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-serif-display text-base font-bold text-[#18231b]">
                      SafeSignal
                    </span>
                    <p className="text-[11px] text-[#4f6152]">
                      {user.fullName} • {user.contacts?.[0]?.name} + 2 Contacts
                    </p>
                  </div>
                </div>

                {/* Desktop Tab Navigation */}
                {!calculatorMode && (
                  <nav className="hidden items-center gap-1 rounded-2xl bg-[#f3f6f2] p-1 md:flex">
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

                {/* Quick Emergency & Disguise Controls (NO Hold-for-SOS, NO Fake Call) */}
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
                        handleInstantSOS('ERSS 112 Direct Dispatch');
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-1.5 text-xs font-bold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#2e4734]" />
                    112
                  </a>

                  <button
                    type="button"
                    onClick={() => setCalculatorMode((v) => !v)}
                    title="Calculator Disguise"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2]"
                  >
                    <Calculator className="h-3.5 w-3.5 text-[#2e4734]" />
                    <span className="hidden sm:inline">
                      {calculatorMode ? 'Exit Disguise' : 'Disguise'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLogDrawer(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2]"
                  >
                    <Activity className="h-3.5 w-3.5 text-[#2e4734]" />
                    {logs.length > 0 && (
                      <span className="rounded-full bg-[#2e4734] px-1.5 text-[10px] text-white">
                        {logs.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPitchDeck(true)}
                    className="hidden items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2] sm:inline-flex"
                  >
                    <Presentation className="h-3.5 w-3.5 text-[#2e4734]" />
                    Deck
                  </button>
                </div>
              </div>
            </header>

            {/* Instant SOS Confirmation Modal */}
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
              <div className="fixed bottom-20 left-1/2 z-40 w-[92%] max-w-md -translate-x-1/2 md:bottom-6">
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

            {/* Main Content */}
            <main className="mx-auto max-w-6xl px-4 py-5 pb-24 md:pb-8">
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
                  {activeTab === 'travel' && (
                    <TravelTab
                      user={user}
                      activeTrip={activeTrip}
                      onStartTrip={handleStartTrip}
                      onEndTripSafe={handleEndTripSafe}
                      onExtendTrip={handleExtendTrip}
                      onInstantSOS={handleInstantSOS}
                      onCovertSOS={handleCovertSOS}
                      onSimulateStage={handleSimulateStage}
                      escalationState={escalationState}
                      onPrimaryContactDecision={handlePrimaryContactDecision}
                      batteryLevel={batteryLevel}
                      onSimulateLowBattery={handleSimulateLowBattery}
                      smartSignals={smartSignals}
                      onToggleSmartSignal={handleToggleSmartSignal}
                      liveCoords={liveCoords}
                      homeLocation={homeLocation}
                      onChangeHomeLocation={(loc) => {
                        setHomeLocation(loc);
                        pushLog(`Vashi Home pin updated to ${loc.label}.`, 'info');
                      }}
                      reports={reports}
                      onUpdateVoiceLanguage={(lang) =>
                        handleUpdateUser({ ...user, voiceLanguage: lang })
                      }
                    />
                  )}
                  {activeTab === 'map' && (
                    <MapTab
                      reports={reports}
                      homeLocation={homeLocation}
                      onChangeHomeLocation={(loc) => {
                        setHomeLocation(loc);
                        pushLog(`Vashi Home pin updated to ${loc.label}.`, 'info');
                      }}
                    />
                  )}
                  {activeTab === 'community' && (
                    <CommunityTab
                      reports={reports}
                      onAddReport={handleAddReport}
                      onCorroborate={handleCorroborate}
                      onMarkClear={handleMarkClear}
                      onVerifyTrusted={handleVerifyTrusted}
                    />
                  )}
                  {activeTab === 'offline' && (
                    <OfflineTab
                      user={user}
                      liveCoords={liveCoords}
                      batteryLevel={batteryLevel}
                      onLogAction={(msg) => pushLog(msg, 'info')}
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
                </>
              )}
            </main>

            {/* Mobile Bottom Navigation */}
            {!calculatorMode && (
              <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#d5ded5] bg-white/95 backdrop-blur-md md:hidden">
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
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}

            {/* Dispatch Audit Log Drawer */}
            {showLogDrawer && (
              <div className="fixed inset-0 z-50 flex justify-end bg-[#101812]/45 backdrop-blur-xs">
                <div className="flex h-full w-full max-w-md flex-col border-l border-[#dce4dc] bg-white p-5 shadow-2xl">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-serif-display text-base font-bold text-[#18231b]">
                        Live Dispatch &amp; Escalation Log
                      </h3>
                      <p className="text-xs text-[#4f6152]">
                        Real-time SOS &amp; check-in audit trail
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLogDrawer(false)}
                      className="rounded-xl border border-[#d5ded5] bg-[#f8faf7] p-2 text-[#18231b]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-2 overflow-y-auto">
                    {logs.length === 0 ? (
                      <p className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4 text-xs text-[#4f6152]">
                        No dispatch events yet. Trigger SOS, covert phrase, or a check-in to view
                        live logs.
                      </p>
                    ) : (
                      logs.map((log) => (
                        <div
                          key={log.id}
                          className={`rounded-2xl border px-3.5 py-2.5 text-xs ${
                            log.tone === 'danger'
                              ? 'border-[#f2c4c4] bg-[#fdf2f2] text-[#9f2323]'
                              : log.tone === 'warning'
                                ? 'border-amber-300 bg-amber-50 text-amber-900'
                                : 'border-[#dce4dc] bg-[#f8faf7] text-[#18231b]'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-[10px] text-[#5c6d5f]">
                            [{log.time}]
                          </span>
                          {log.title}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {showPitchDeck && <PitchDeckModal onClose={() => setShowPitchDeck(false)} />}
          </>
        )}
      </div>
    </div>
  );
}
