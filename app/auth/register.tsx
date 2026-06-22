import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, Phone, Mail, Lock, ArrowRight, ChevronLeft } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_WIDE = SCREEN_WIDTH >= 768;

type Lang = 'en' | 'am';

const copy: Record<Lang, Record<string, string>> = {
  en: {
    tagline1: 'Save together.',
    tagline2: 'Win fair turns.',
    desc: 'Digital Equb circles with live witnessed draws, transparent rotation, and tiered identity verification — built for Ethiopian and diaspora communities.',
    stat1: '12,400+',
    stat1Label: 'Active members',
    stat2: 'ETB 38M',
    stat2Label: 'Circulated safely',
    heading: 'Create your account',
    subheading: 'Minimum 8 characters with a number, uppercase letter and symbol.',
    phone: 'Phone number',
    phonePlaceholder: '+251 91 234 5678',
    phoneHint: 'E.164 format, e.g. +251911234567',
    email: 'Email address',
    emailPlaceholder: 'you@example.com',
    password: 'Password',
    passwordPlaceholder: 'Create a password',
    referralLabel: 'Referral code (optional)',
    referralPlaceholder: 'e.g. SELAM250',
    cta: 'Create account',
    loginPrompt: 'Already have an account?',
    loginLink: 'Log in',
    errorEmpty: 'Please fill in all required fields.',
    errorAuth: 'Registration failed. Please try again.',
    weak: 'Weak',
    fair: 'Fair',
    strong: 'Strong',
  },
  am: {
    tagline1: 'አብሮ ቆጥቡ።',
    tagline2: 'ፍትሃዊ ዕጣ ይሳለሙ።',
    desc: 'በቀጥታ ምስክር ዕጣ፣ ግልጽ ሽክርክሪት፣ እና ደረጃ ያለው ማንነት ማረጋገጫ — ለኢትዮጵያውያን እና ዳያስፖራ ማህበረሰብ።',
    stat1: '12,400+',
    stat1Label: 'ንቁ አባላት',
    stat2: 'ETB 38M',
    stat2Label: 'ያለ ችግር ዞሯል',
    heading: 'መለያ ይፍጠሩ',
    subheading: 'ቢያንስ 8 ቁምፊ፣ ቁጥር፣ ትልቅ ፊደል እና ምልክት ያስፈልጋል።',
    phone: 'ስልክ ቁጥር',
    phonePlaceholder: '+251 91 234 5678',
    phoneHint: 'E.164 ቅርፀት፣ ለምሳሌ +251911234567',
    email: 'ኢሜይል',
    emailPlaceholder: 'you@example.com',
    password: 'የይለፊያ ቃል',
    passwordPlaceholder: 'የይለፊያ ቃል ያስገቡ',
    referralLabel: 'የቀጠሮ ኮድ (ምርጫ)',
    referralPlaceholder: 'ለምሳሌ SELAM250',
    cta: 'መለያ ፍጠር',
    loginPrompt: 'መለያ አለዎት?',
    loginLink: 'ግባ',
    errorEmpty: 'እባክዎ ሁሉንም ግዴታ ሜዳዎች ይሙሉ።',
    errorAuth: 'ምዝገባ አልተሳካም። እንደገና ይሞክሩ።',
    weak: 'ደካማ',
    fair: 'መካከለኛ',
    strong: 'ጠንካራ',
  },
};

function getPasswordStrength(pw: string): 0 | 1 | 2 | 3 {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score as 0 | 1 | 2 | 3;
}

const STRENGTH_COLORS = ['#D1D5DB', '#EF4444', '#F59E0B', '#16A34A'];

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [lang, setLang] = useState<Lang>('en');
  const c = copy[lang];

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(password);
  const strengthLabel = [null, c.weak, c.fair, c.strong][strength];

  const handleRegister = async () => {
    if (!phone.trim() || !email.trim() || !password.trim()) {
      setError(c.errorEmpty);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    const displayName = email.trim().split('@')[0];
    const result = await signUp(email.trim(), password, displayName, phone.trim());
    setIsSubmitting(false);
    if (result.error) {
      setError(result.error.message || c.errorAuth);
    } else {
      router.replace('/auth/kyc');
    }
  };

  const LangToggle = ({ style }: { style?: any }) => (
    <View style={[S.langToggleWrap, style]}>
      <TouchableOpacity
        style={[S.langPill, lang === 'en' && S.langPillActive]}
        onPress={() => setLang('en')}
      >
        <Text style={[S.langPillText, lang === 'en' && S.langPillTextActive]}>EN</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[S.langPill, lang === 'am' && S.langPillActive]}
        onPress={() => setLang('am')}
      >
        <Text style={[S.langPillText, lang === 'am' && S.langPillTextActive]}>አማ</Text>
      </TouchableOpacity>
    </View>
  );

  const BrandSide = () => (
    <View style={S.brandSide}>
      <View style={S.logoBox}>
        <Text style={S.logoLetter}>E</Text>
      </View>
      <Text style={S.headline1}>{c.tagline1}</Text>
      <Text style={S.headline2}>{c.tagline2}</Text>
      <Text style={S.brandBody}>{c.desc}</Text>
      <View style={S.statsRow}>
        <View>
          <Text style={S.statNum}>{c.stat1}</Text>
          <Text style={S.statLbl}>{c.stat1Label}</Text>
        </View>
        <View>
          <Text style={S.statNum}>{c.stat2}</Text>
          <Text style={S.statLbl}>{c.stat2Label}</Text>
        </View>
      </View>
    </View>
  );

  const FormCard = () => (
    <View style={S.card}>
      <TouchableOpacity style={S.backBtn} onPress={() => router.back()}>
        <ChevronLeft size={16} color="#374151" strokeWidth={2.5} />
      </TouchableOpacity>

      <Text style={S.cardHeading}>{c.heading}</Text>
      <Text style={S.cardSub}>{c.subheading}</Text>

      {error ? (
        <View style={S.errorBanner}>
          <Text style={S.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Phone */}
      <View style={S.fieldWrap}>
        <Text style={S.fieldLabel}>{c.phone}</Text>
        <View style={S.inputBox}>
          <Phone size={15} color="#9CA3AF" strokeWidth={1.5} />
          <TextInput
            style={S.inp}
            placeholder={c.phonePlaceholder}
            placeholderTextColor="#9CA3AF"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />
        </View>
        <Text style={S.hint}>{c.phoneHint}</Text>
      </View>

      {/* Email */}
      <View style={S.fieldWrap}>
        <Text style={S.fieldLabel}>{c.email}</Text>
        <View style={S.inputBox}>
          <Mail size={15} color="#9CA3AF" strokeWidth={1.5} />
          <TextInput
            style={S.inp}
            placeholder={c.emailPlaceholder}
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        </View>
      </View>

      {/* Password */}
      <View style={S.fieldWrap}>
        <Text style={S.fieldLabel}>{c.password}</Text>
        <View style={S.inputBox}>
          <Lock size={15} color="#9CA3AF" strokeWidth={1.5} />
          <TextInput
            style={[S.inp, { flex: 1 }]}
            placeholder={c.passwordPlaceholder}
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={S.eyeBtn}>
            {showPassword
              ? <EyeOff size={15} color="#9CA3AF" strokeWidth={1.5} />
              : <Eye size={15} color="#9CA3AF" strokeWidth={1.5} />}
          </TouchableOpacity>
        </View>
        {password.length > 0 ? (
          <View style={S.strengthRow}>
            {[1, 2, 3].map((i) => (
              <View
                key={i}
                style={[S.strengthSeg, { backgroundColor: i <= strength ? STRENGTH_COLORS[strength] : '#E5E7EB' }]}
              />
            ))}
            {strengthLabel ? (
              <Text style={[S.strengthLbl, { color: STRENGTH_COLORS[strength] }]}>{strengthLabel}</Text>
            ) : null}
          </View>
        ) : (
          <Text style={S.hint}>{c.subheading}</Text>
        )}
      </View>

      {/* Referral */}
      <View style={S.fieldWrap}>
        <Text style={S.fieldLabel}>{c.referralLabel}</Text>
        <View style={S.inputBox}>
          <TextInput
            style={[S.inp, { paddingLeft: 4 }]}
            placeholder={c.referralPlaceholder}
            placeholderTextColor="#9CA3AF"
            value={referral}
            onChangeText={setReferral}
            autoCapitalize="characters"
          />
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={[S.cta, isSubmitting && S.ctaDisabled]}
        onPress={handleRegister}
        disabled={isSubmitting}
        activeOpacity={0.88}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={S.ctaText}>{c.cta}</Text>
            <ArrowRight size={17} color="#fff" strokeWidth={2.5} style={{ marginLeft: 8 }} />
          </>
        )}
      </TouchableOpacity>

      <View style={S.loginRow}>
        <Text style={S.loginPrompt}>{c.loginPrompt} </Text>
        <TouchableOpacity onPress={() => router.replace('/auth/login')}>
          <Text style={S.loginLink}>{c.loginLink}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (IS_WIDE) {
    return (
      <View style={S.wideRoot}>
        <LangToggle style={S.langFixed} />
        <BrandSide />
        <ScrollView
          style={S.wideRight}
          contentContainerStyle={S.wideRightContent}
          showsVerticalScrollIndicator={false}
        >
          <FormCard />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={S.mobileRoot}>
      <LangToggle style={S.langMobile} />
      <View style={S.mobileHero}>
        <View style={S.logoBox}>
          <Text style={S.logoLetter}>E</Text>
        </View>
        <Text style={S.headline1}>{c.tagline1}</Text>
        <Text style={S.headline2}>{c.tagline2}</Text>
        <Text style={S.heroDes}>{c.desc}</Text>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          style={S.mobileScroll}
          contentContainerStyle={S.mobileScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <FormCard />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const NAVY = '#0B1828';
const GREEN = '#16A34A';
const AMBER = '#F59E0B';

const S = StyleSheet.create({
  // Wide
  wideRoot: { flex: 1, flexDirection: 'row', backgroundColor: NAVY },
  langFixed: { position: 'absolute', top: 20, right: 24, zIndex: 50 },
  brandSide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 52,
    paddingVertical: 48,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.07)',
  },
  wideRight: { width: 480, maxWidth: 520 },
  wideRightContent: { flexGrow: 1, justifyContent: 'center', padding: 32 },

  // Mobile
  mobileRoot: { flex: 1, backgroundColor: NAVY },
  langMobile: { position: 'absolute', top: 16, right: 16, zIndex: 50 },
  mobileHero: { paddingHorizontal: 24, paddingTop: 52, paddingBottom: 24 },
  heroDes: { fontSize: 13, lineHeight: 20, color: 'rgba(255,255,255,0.5)', marginTop: 10 },
  mobileScroll: { flex: 1 },
  mobileScrollContent: { paddingHorizontal: 16, paddingBottom: 48 },

  // Language toggle
  langToggleWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  langPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  langPillActive: { backgroundColor: AMBER },
  langPillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.65)' },
  langPillTextActive: { color: '#fff' },

  // Brand side
  logoBox: {
    width: 54,
    height: 54,
    borderRadius: 13,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  logoLetter: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headline1: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: -1, lineHeight: 42 },
  headline2: { fontSize: 34, fontWeight: '800', color: AMBER, letterSpacing: -1, lineHeight: 42, marginBottom: 18 },
  brandBody: { fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.52)', marginBottom: 36, maxWidth: 380 },
  statsRow: { flexDirection: 'row', gap: 44 },
  statNum: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  statLbl: { fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: '500', marginTop: 2 },

  // Card
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 40,
    elevation: 20,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    alignSelf: 'flex-start',
  },
  cardHeading: { fontSize: 22, fontWeight: '800', color: '#111827', letterSpacing: -0.5, marginBottom: 6 },
  cardSub: { fontSize: 13, color: '#6B7280', lineHeight: 20, marginBottom: 20 },
  errorBanner: { backgroundColor: '#FEF2F2', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16 },
  errorText: { fontSize: 13, color: '#EF4444', fontWeight: '500' },

  // Fields
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  hint: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 11,
    backgroundColor: '#F9FAFB',
    height: 46,
    paddingHorizontal: 14,
  },
  inp: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    height: 46,
    outlineStyle: 'none',
  } as any,
  eyeBtn: { padding: 3 },

  // Strength
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  strengthSeg: { flex: 1, height: 3, borderRadius: 99 },
  strengthLbl: { fontSize: 11, fontWeight: '600', minWidth: 42, marginLeft: 2 },

  // CTA
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN,
    borderRadius: 12,
    height: 52,
    marginTop: 10,
    marginBottom: 18,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 6,
  },
  ctaDisabled: { backgroundColor: '#9CA3AF', shadowOpacity: 0 },
  ctaText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: -0.2 },

  // Login row
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  loginPrompt: { fontSize: 14, color: '#6B7280' },
  loginLink: { fontSize: 14, fontWeight: '700', color: GREEN },
});
