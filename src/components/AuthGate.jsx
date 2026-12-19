import { useState } from 'react';
import {
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Presentation,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import SecurityCaptcha from './SecurityCaptcha';
import { VOICE_LANGUAGES } from '../data/mockData';
import { generateCaptchaCode } from '../utils/storage';

const EMPTY_CONTACT = { name: '', relation: '', phone: '', email: '' };

const DEMO_SIGNUP_DATA = {
  fullName: 'Aarohi Deshmukh',
  email: 'aarohi.deshmukh@apv.ac.in',
  phone: '9822011200',
  password: 'SafeSignal@2026',
  normalPin: '2580',
  duressPin: '9999',
  voiceLanguage: 'en',
  safeZone: 'Fr. Agnel Polytechnic (Sec 9A) & Vashi Home',
  primaryContact: {
    name: 'Meera Deshmukh',
    relation: 'Mother (Primary)',
    phone: '9822011201',
    email: 'meera.family@example.com',
  },
  secondaryContacts: [
    {
      name: 'Rohan Kulkarni',
      relation: 'Brother',
      phone: '9822011202',
      email: 'rohan.k@example.com',
    },
    {
      name: 'Kavya Joshi',
      relation: 'Trusted Friend',
      phone: '9822011203',
      email: 'kavya.j@example.com',
    },
  ],
};

function ContactFields({ title, badge, contact, onChange }) {
  return (
    <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-bold text-[#18231b]">{title}</span>
        <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-medium text-[#2e4734]">
          {badge}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <input
          type="text"
          value={contact.name}
          onChange={(e) => onChange({ ...contact, name: e.target.value })}
          placeholder="Full Name *"
          className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
        />
        <input
          type="text"
          value={contact.relation}
          onChange={(e) => onChange({ ...contact, relation: e.target.value })}
          placeholder="Relationship (e.g. Mother)"
          className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
        />
        <input
          type="email"
          value={contact.email}
          onChange={(e) => onChange({ ...contact, email: e.target.value })}
          placeholder="Email *"
          className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
        />
        <input
          type="tel"
          value={contact.phone}
          onChange={(e) => onChange({ ...contact, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
          placeholder="10-digit Mobile *"
          className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function AuthGate({ onAuthenticated, onOpenPitchDeck }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [signupStep, setSignupStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode(5));
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [normalPin, setNormalPin] = useState('');
  const [duressPin, setDuressPin] = useState('');
  const [voiceLanguage, setVoiceLanguage] = useState('en');
  const [safeZone, setSafeZone] = useState('Fr. Agnel Polytechnic (Sec 9A), Vashi');
  const [primaryContact, setPrimaryContact] = useState({ ...EMPTY_CONTACT });
  const [secondaryContacts, setSecondaryContacts] = useState([
    { ...EMPTY_CONTACT },
    { ...EMPTY_CONTACT },
  ]);
  const [sendTestOnSignup, setSendTestOnSignup] = useState(true);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(true);
  const [formError, setFormError] = useState('');

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode(5));
    setCaptchaInput('');
    setCaptchaError('');
  };

  const fillDemoProfile = () => {
    setFormError('');
    if (mode === 'login') {
      setLoginIdentifier(DEMO_SIGNUP_DATA.email);
      setLoginPassword(DEMO_SIGNUP_DATA.password);
    } else {
      setFullName(DEMO_SIGNUP_DATA.fullName);
      setEmail(DEMO_SIGNUP_DATA.email);
      setPhone(DEMO_SIGNUP_DATA.phone);
      setPassword(DEMO_SIGNUP_DATA.password);
      setNormalPin(DEMO_SIGNUP_DATA.normalPin);
      setDuressPin(DEMO_SIGNUP_DATA.duressPin);
      setVoiceLanguage(DEMO_SIGNUP_DATA.voiceLanguage);
      setSafeZone(DEMO_SIGNUP_DATA.safeZone);
      setPrimaryContact(DEMO_SIGNUP_DATA.primaryContact);
      setSecondaryContacts(DEMO_SIGNUP_DATA.secondaryContacts);
      setAcceptedPrivacy(true);
      setSignupStep(3);
    }
  };

  const verifyCaptcha = () => {
    if (!captchaInput.trim()) {
      setCaptchaError('Please enter the security CAPTCHA characters.');
      return false;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setCaptchaError('CAPTCHA did not match. Please try the new code.');
      setCaptchaCode(generateCaptchaCode(5));
      setCaptchaInput('');
      return false;
    }
    setCaptchaError('');
    return true;
  };

  const validateContact = (c, label) => {
    if (!c.name.trim()) return `${label}: Name is required.`;
    if (!/^\d{10}$/.test(c.phone.trim())) return `${label}: Enter a valid 10-digit mobile number.`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) return `${label}: Enter a valid email.`;
    return null;
  };

  const validateStep1 = () => {
    if (!fullName.trim()) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email.';
    if (!/^\d{10}$/.test(phone.trim())) return 'Please enter a valid 10-digit mobile number.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (!/^\d{4,6}$/.test(normalPin)) return 'Normal PIN must be 4–6 digits.';
    if (!/^\d{4,6}$/.test(duressPin)) return 'Duress PIN must be 4–6 digits.';
    if (normalPin === duressPin) return 'Duress PIN must differ from Normal PIN.';
    return null;
  };

  const validateStep2 = () => {
    return (
      validateContact(primaryContact, 'Emergency Contact 1') ||
      validateContact(secondaryContacts[0], 'Emergency Contact 2') ||
      validateContact(secondaryContacts[1], 'Emergency Contact 3')
    );
  };

  const goNextStep = () => {
    setFormError('');
    if (signupStep === 1) {
      const err = validateStep1();
      if (err) return setFormError(err);
      setSignupStep(2);
    } else if (signupStep === 2) {
      const err = validateStep2();
      if (err) return setFormError(err);
      setSignupStep(3);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setFormError('Enter your email/mobile and password.');
      return;
    }
    if (!verifyCaptcha()) return;

    const existingRaw = localStorage.getItem('safesignal_registered_account_v1');
    if (existingRaw) {
      try {
        const saved = JSON.parse(existingRaw);
        const matchesId =
          saved.email.toLowerCase() === loginIdentifier.trim().toLowerCase() ||
          saved.phone === loginIdentifier.trim();
        if (matchesId && saved.password === loginPassword) {
          onAuthenticated(saved);
          return;
        }
        if (matchesId && saved.password !== loginPassword) {
          setFormError('Incorrect password for this account.');
          refreshCaptcha();
          return;
        }
      } catch {
        // Fallback
      }
    }

    if (
      (loginIdentifier.trim().toLowerCase() === DEMO_SIGNUP_DATA.email.toLowerCase() ||
        loginIdentifier.trim() === DEMO_SIGNUP_DATA.phone) &&
      loginPassword === DEMO_SIGNUP_DATA.password
    ) {
      onAuthenticated({
        ...DEMO_SIGNUP_DATA,
        contacts: [
          { ...DEMO_SIGNUP_DATA.primaryContact, isPrimary: true, verified: true },
          { ...DEMO_SIGNUP_DATA.secondaryContacts[0], isPrimary: false, verified: true },
          { ...DEMO_SIGNUP_DATA.secondaryContacts[1], isPrimary: false, verified: true },
        ],
        createdAt: new Date().toISOString(),
      });
      return;
    }

    setFormError('Account not found on this device. Use Sign Up or "Use Demo Account (Aarohi)".');
    refreshCaptcha();
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const err1 = validateStep1();
    if (err1) {
      setSignupStep(1);
      return setFormError(err1);
    }
    const err2 = validateStep2();
    if (err2) {
      setSignupStep(2);
      return setFormError(err2);
    }
    if (!acceptedPrivacy) return setFormError('Please accept the privacy & safety guidelines.');
    if (!verifyCaptcha()) return;

    const newUser = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      normalPin,
      duressPin,
      voiceLanguage,
      safeZone: safeZone.trim() || 'Vashi Safe Zone',
      contacts: [
        { ...primaryContact, isPrimary: true, verified: sendTestOnSignup },
        { ...secondaryContacts[0], isPrimary: false, verified: sendTestOnSignup },
        { ...secondaryContacts[1], isPrimary: false, verified: sendTestOnSignup },
      ],
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('safesignal_registered_account_v1', JSON.stringify(newUser));
    } catch {
      // Ignore
    }
    onAuthenticated(newUser);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:py-12">
      {/* Top Bar */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2e4734] text-white shadow-md">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif-display text-lg font-bold text-[#18231b]">SafeSignal</span>
            <p className="text-[11px] text-[#4b5c4e]">Personal Safety &amp; Check-In Network</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPitchDeck}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfd9cf] bg-white/90 px-3 py-2 text-xs font-semibold text-[#233828] shadow-sm hover:bg-[#edf3ed]"
        >
          <Presentation className="h-3.5 w-3.5 text-[#2e4734]" />
          Judges Deck
        </button>
      </div>

      {/* Crisp White Editorial Card Matching Screenshot */}
      <div className="rounded-3xl border border-[#dce4dc] bg-white/95 p-6 shadow-xl backdrop-blur-md">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-serif-display text-2xl font-bold text-[#18231b]">
            {mode === 'login' ? 'Sign In to SafeSignal' : 'Create SafeSignal Account'}
          </h1>
        </div>

        {/* Segmented Login | Sign Up Pill Bar */}
        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#f3f6f2] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setFormError('');
              refreshCaptcha();
            }}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-[#18231b] shadow-sm'
                : 'text-[#4f6152] hover:text-[#18231b]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setFormError('');
              refreshCaptcha();
            }}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === 'signup'
                ? 'bg-white text-[#18231b] shadow-sm'
                : 'text-[#4f6152] hover:text-[#18231b]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#18231b]">
                Email Address
              </label>
              <input
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#d5ded5] bg-white px-3.5 py-2.5 text-sm text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#18231b]">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-[#5b6d5e] hover:text-[#18231b]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <SecurityCaptcha
              code={captchaCode}
              userInput={captchaInput}
              onInputChange={setCaptchaInput}
              onRefresh={refreshCaptcha}
              error={captchaError}
            />

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-[#f2c4c4] bg-[#fdf2f2] p-3 text-xs text-[#b82d2d]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#2e4734] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243929]"
            >
              Login
            </button>

            <div className="flex items-center justify-between gap-3 border-t border-[#e5ece5] pt-4">
              <span className="text-xs text-[#4f6152]">
                Just exploring the hackathon prototype?
              </span>
              <button
                type="button"
                onClick={fillDemoProfile}
                className="shrink-0 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3.5 py-2 text-xs font-semibold text-[#18231b] transition hover:bg-[#dce8dc]"
              >
                Use Demo Account (Aarohi)
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-4">
            {/* Step Progress */}
            <div className="flex items-center justify-between gap-2">
              {[
                { step: 1, label: '1. Account & PINs' },
                { step: 2, label: '2. 3 Contacts' },
                { step: 3, label: '3. CAPTCHA' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setSignupStep(s.step);
                  }}
                  className={`flex-1 rounded-xl px-2 py-2 text-center text-[11px] font-semibold transition ${
                    signupStep === s.step
                      ? 'bg-[#2e4734] text-white'
                      : signupStep > s.step
                        ? 'bg-[#eaf1ea] text-[#2e4734]'
                        : 'bg-[#f3f6f2] text-[#5c6d5f]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {signupStep === 1 && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarohi Deshmukh"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Mobile (+91) *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full rounded-xl border border-[#d5ded5] bg-white py-2 pl-3 pr-9 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-2 text-[#5b6d5e]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#2e4734]">
                      Normal PIN (4–6 digits) *
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={normalPin}
                      onChange={(e) => setNormalPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="e.g. 2580"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#b82d2d]">
                      Duress PIN (distinct) *
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={duressPin}
                      onChange={(e) => setDuressPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="e.g. 9999"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#18231b]">
                      Voice Language
                    </label>
                    <select
                      value={voiceLanguage}
                      onChange={(e) => setVoiceLanguage(e.target.value)}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-2.5 py-2 text-xs text-[#18231b]"
                    >
                      {VOICE_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label} ({l.native})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {signupStep === 2 && (
              <div className="space-y-3">
                <ContactFields
                  title="Emergency Contact 1 (Alerted First)"
                  badge="Primary"
                  contact={primaryContact}
                  onChange={setPrimaryContact}
                />
                <ContactFields
                  title="Emergency Contact 2"
                  badge="Backup"
                  contact={secondaryContacts[0]}
                  onChange={(updated) => setSecondaryContacts([updated, secondaryContacts[1]])}
                />
                <ContactFields
                  title="Emergency Contact 3"
                  badge="Backup"
                  contact={secondaryContacts[1]}
                  onChange={(updated) => setSecondaryContacts([secondaryContacts[0], updated])}
                />
              </div>
            )}

            {signupStep === 3 && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                    Primary Safe Zone
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#5b6d5e]" />
                    <input
                      type="text"
                      value={safeZone}
                      onChange={(e) => setSafeZone(e.target.value)}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white py-2.5 pl-9 pr-3 text-xs text-[#18231b]"
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3 text-xs text-[#2b3c2e]">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sendTestOnSignup}
                      onChange={(e) => setSendTestOnSignup(e.target.checked)}
                      className="rounded border-[#b9c7ba] text-[#2e4734]"
                    />
                    Send verification ping to all 3 emergency contacts
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="rounded border-[#b9c7ba] text-[#2e4734]"
                    />
                    Always keep reports anonymous &amp; accept ERSS 112 safety guidelines
                  </label>
                </div>

                <SecurityCaptcha
                  code={captchaCode}
                  userInput={captchaInput}
                  onInputChange={setCaptchaInput}
                  onRefresh={refreshCaptcha}
                  error={captchaError}
                />
              </div>
            )}

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-[#f2c4c4] bg-[#fdf2f2] p-3 text-xs text-[#b82d2d]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              {signupStep > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setSignupStep((s) => s - 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-[#f3f6f2] px-4 py-3 text-xs font-semibold text-[#18231b]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              )}

              {signupStep < 3 ? (
                <button
                  type="button"
                  onClick={goNextStep}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2e4734] py-3 text-sm font-semibold text-white hover:bg-[#243929]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2e4734] py-3 text-sm font-semibold text-white hover:bg-[#243929]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Create Account
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#e5ece5] pt-3">
              <span className="text-xs text-[#4f6152]">Want a quick demo setup?</span>
              <button
                type="button"
                onClick={fillDemoProfile}
                className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b]"
              >
                Use Demo Account (Aarohi)
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
