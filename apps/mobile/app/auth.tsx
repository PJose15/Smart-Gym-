/**
 * Onboarding / Auth Screen — DOC_10 compliant.
 * Multi-step flow: Phone → OTP → Goal → Experience → Done
 * 90-second target from scan to first set.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { useLanguage } from '../../signature/Language';
import { useReducedMotion } from '../src/hooks/useReducedMotion';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { apiOrigin } from '../src/lib/origin';
import { supabase } from '../src/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';
import { typography } from '../src/theme/typography';
import { AnimatedScreen } from '../src/components/AnimatedScreen';

// ─── Types ────────────────────────────────────────────
type OnboardingStep = 'phone' | 'otp' | 'goal' | 'experience';

type UserGoal = 'strength' | 'hypertrophy' | 'endurance' | 'general';
type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

const GOALS: Array<{ key: UserGoal; icon: string; label: string; sub: string }> = [
  {
    key: 'hypertrophy',
    icon: '\uD83D\uDCAA',
    label: 'Build Muscle',
    sub: 'Grow size and definition',
  },
  {
    key: 'strength',
    icon: '\uD83C\uDFCB\uFE0F',
    label: 'Get Stronger',
    sub: 'Lift heavier, build power',
  },
  {
    key: 'endurance',
    icon: '\uD83C\uDFC3',
    label: 'Stay Fit',
    sub: 'Maintain health and endurance',
  },
  { key: 'general', icon: '\uD83C\uDFAF', label: 'General Fitness', sub: 'All-around improvement' },
];

const EXPERIENCE_LEVELS: Array<{ key: ExperienceLevel; label: string; sub: string }> = [
  { key: 'beginner', label: 'Beginner', sub: 'New to lifting or < 6 months' },
  { key: 'intermediate', label: 'Intermediate', sub: '6 months to 2 years' },
  { key: 'advanced', label: 'Advanced', sub: '2+ years of consistent training' },
];

const optionsEs = {
  hypertrophy: ['Ganar músculo', 'Aumentar tamaño y definición'],
  strength: ['Ganar fuerza', 'Levantar más peso y desarrollar potencia'],
  endurance: ['Mantener la forma', 'Mantener la salud y la resistencia'],
  general: ['Condición física general', 'Mejorar en todos los aspectos'],
  beginner: ['Principiante', 'Menos de seis meses de experiencia'],
  intermediate: ['Intermedio', 'De seis meses a dos años'],
  advanced: ['Avanzado', 'Más de dos años de entrenamiento constante'],
};
export default function AuthScreen() {
  const router = useRouter();
  const { es, setLanguage } = useLanguage();
  const reduced = useReducedMotion();
  const verifying = useRef(false);
  const signedInHere = useRef(false);

  useEffect(() => {
    let active = true;
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && data.session && !signedInHere.current) router.replace('/(tabs)');
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  const [step, setStep] = useState<OnboardingStep>('phone');
  const [firstName, setFirstName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<UserGoal | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceLevel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const gateway = apiOrigin();
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem('signature:welcome')
      .then((v) => {
        if (active && v === 'seen') setIsReturningMember(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [isReturningMember, setIsReturningMember] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Animations
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(30)).current;

  const animateStepIn = useCallback(() => {
    if (reduced) {
      fadeIn.setValue(1);
      slideUp.setValue(0);
      return;
    }
    fadeIn.setValue(0);
    slideUp.setValue(30);
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideUp, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();
  }, [fadeIn, slideUp, reduced]);

  useEffect(() => {
    animateStepIn();
  }, [step, animateStepIn]);

  // OTP resend cooldown timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setTimeout(() => setOtpCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCooldown]);

  // ─── Step 1: Send OTP ──────────────────────────────
  const handleSendOTP = async () => {
    if (loading || otpCooldown > 0) return;

    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      setError(es ? 'Ingresa tu teléfono.' : 'Please enter your phone number.');
      return;
    }
    if (!isReturningMember && !firstName.trim()) {
      setError(es ? 'Ingresa tu nombre.' : 'Please enter your first name.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: trimmedPhone,
      });

      if (otpError) throw otpError;
      setOtpCode('');
      setOtpCooldown(30);
      setStep('otp');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Dev-only: password sign-in with the seeded demo member (Marcus Rodriguez,
  // Iron Society). Phone OTP needs a live SMS provider, so dev builds get a
  // one-tap bypass. Stripped from production bundles via __DEV__.
  const handleDemoSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      const { error: pwError } = await supabase.auth.signInWithPassword({
        email: 'member.demo@nexera.app',
        password: 'NexeraDemo1!',
      });
      if (pwError) throw pwError;
      router.replace('/(tabs)');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 2: Verify OTP ────────────────────────────
  const handleVerifyOTP = async (token: string) => {
    if (loading || verifying.current) return;
    if (token.length !== 6) {
      setError(es ? 'Ingresa los seis dígitos del código.' : 'Please enter the 6-digit code.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      verifying.current = true;
      signedInHere.current = true;
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token,
        type: 'sms',
      });

      if (verifyError) throw verifyError;
      void AsyncStorage.setItem('signature:welcome', 'seen').catch(() => {});

      // Returning members skip intake
      if (isReturningMember) {
        router.replace('/(tabs)');
        return;
      }

      setStep('goal');
    } catch (err: unknown) {
      signedInHere.current = false;
      setOtpCode('');
      setError(err instanceof Error ? err.message : 'Invalid code. Try again.');
    } finally {
      verifying.current = false;
      setLoading(false);
    }
  };

  // ─── Step 3: Save goal ─────────────────────────────
  const handleGoalSelect = (goal: UserGoal) => {
    setSelectedGoal(goal);
    setStep('experience');
  };

  // ─── Step 4: Save experience & complete ────────────
  const handleExperienceSelect = async (exp: ExperienceLevel) => {
    setSelectedExperience(exp);

    try {
      setLoading(true);
      setError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get gym from membership
      const profile = await supabase.rpc('upsert_own_profile', { p_full_name: firstName.trim() });
      if (profile.error) throw profile.error;
      const { data: memberData, error: membershipError } = await supabase
        .from('gym_members')
        .select('gym_id')
        .eq('profile_id', user.id)
        .limit(1)
        .maybeSingle();

      if (membershipError) throw membershipError;
      if (memberData?.gym_id) {
        const training = await supabase.from('user_training_profiles').upsert(
          {
            profile_id: user.id,
            gym_id: memberData.gym_id,
            goal: selectedGoal || 'general',
            experience: exp,
          },
          { onConflict: 'gym_id,profile_id' },
        );
        if (training.error) throw training.error;

        // Mark onboarding complete via SECURITY DEFINER RPC (migration 035
        // revoked direct write on the gym_members view).
        const status = await supabase.rpc('set_own_onboarding_status', {
          p_gym_id: memberData.gym_id,
          p_status: 'active',
        });
        if (status.error) throw status.error;
      }

      router.replace('/(tabs)');
    } catch (err: unknown) {
      setError(
        es
          ? 'No se pudo guardar. Vuelve a elegir tu nivel para reintentar.'
          : 'Could not save. Choose your level again to retry.',
      );
    } finally {
      setLoading(false);
    }
  };

  // ─── Progress dots ─────────────────────────────────
  const steps: OnboardingStep[] = isReturningMember
    ? ['phone', 'otp']
    : ['phone', 'otp', 'goal', 'experience'];
  const stepIndex = steps.indexOf(step);

  return (
    <AnimatedScreen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand block — serif NEXERA wordmark over near-black canvas */}
          <View style={styles.brandBlock}>
            <Text style={styles.wordmark}>NEXERA</Text>
            <LinearGradient
              colors={['transparent', colors.primary, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.wordmarkRule}
            />
            <Text style={styles.brandTagline}>PERFORM · EVOLVE · ASCEND</Text>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            style={styles.secondaryBtn}
            onPress={() => setLanguage(es ? 'en' : 'es')}
          >
            <Text style={styles.secondaryBtnText}>{es ? 'English' : 'Español'}</Text>
          </TouchableOpacity>
          {/* Progress indicator */}
          <View style={styles.progressRow}>
            {steps.map((s, i) => (
              <View
                key={s}
                style={[styles.progressDot, i <= stepIndex && styles.progressDotActive]}
              />
            ))}
          </View>

          <Animated.View style={{ opacity: fadeIn, transform: [{ translateY: slideUp }] }}>
            {/* ─── STEP 1: Phone ────────────────── */}
            {step === 'phone' && (
              <View style={styles.stepContent}>
                <Text accessibilityRole="header" style={styles.stepHeading}>
                  {es
                    ? isReturningMember
                      ? 'Qué bueno verte.'
                      : 'Vamos a empezar.'
                    : isReturningMember
                      ? 'Welcome back.'
                      : "Let's get you set up."}
                </Text>
                <Text style={styles.stepSubheading}>
                  {es
                    ? isReturningMember
                      ? 'Ingresa tu teléfono para iniciar sesión.'
                      : 'En menos de un minuto podrás entrenar.'
                    : isReturningMember
                      ? 'Enter your phone to sign back in.'
                      : "Under a minute — then you're training."}
                </Text>

                {!isReturningMember && (
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>{es ? 'Nombre' : 'First name'}</Text>
                    <TextInput
                      style={styles.input}
                      accessibilityLabel={es ? 'Nombre' : 'First name'}
                      placeholder={es ? 'Tu nombre' : 'Your first name'}
                      placeholderTextColor={colors.textMuted}
                      value={firstName}
                      onChangeText={setFirstName}
                      autoCapitalize="words"
                      autoComplete="given-name"
                      autoFocus
                      editable={!loading}
                    />
                  </View>
                )}

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{es ? 'Número de teléfono' : 'Phone number'}</Text>
                  <TextInput
                    style={styles.input}
                    accessibilityLabel={es ? 'Número de teléfono' : 'Phone number'}
                    placeholder="+1 (555) 000-0000"
                    placeholderTextColor={colors.textMuted}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    autoFocus={isReturningMember}
                    editable={!loading}
                  />
                </View>

                {error && (
                  <Text accessibilityRole="alert" style={styles.errorText}>
                    {error}
                  </Text>
                )}

                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.primaryBtn, loading && styles.disabledBtn]}
                  onPress={handleSendOTP}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                  ) : (
                    <Text style={styles.primaryBtnText}>{es ? 'Continuar →' : 'Continue →'}</Text>
                  )}
                </TouchableOpacity>

                {!isReturningMember && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.secondaryBtn}
                    onPress={() => setIsReturningMember(true)}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {es ? '¿Ya eres miembro? Inicia sesión' : 'Already a member? Sign in'}
                    </Text>
                  </TouchableOpacity>
                )}
                {isReturningMember && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={styles.secondaryBtn}
                    onPress={() => setIsReturningMember(false)}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {es ? '¿Eres nuevo? Crea una cuenta' : 'New here? Create account'}
                    </Text>
                  </TouchableOpacity>
                )}
                {gateway?.startsWith('https://') &&
                  [
                    [es ? 'Entrenador o propietario' : 'Trainer or gym owner', '/staff/login'],
                    [es ? 'Administrador de la plataforma' : 'Platform admin', '/admin/login'],
                  ].map(([label, path]) => (
                    <TouchableOpacity
                      key={path}
                      style={styles.secondaryBtn}
                      accessibilityRole="link"
                      onPress={() =>
                        void Linking.openURL(gateway + path).catch(() =>
                          setError(
                            es
                              ? 'No se pudo abrir el acceso del personal.'
                              : 'Could not open staff sign-in.',
                          ),
                        )
                      }
                    >
                      <Text style={styles.secondaryBtnText}>{label} ↗</Text>
                    </TouchableOpacity>
                  ))}
                {__DEV__ && (
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={handleDemoSignIn}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel="Sign in with demo account"
                  >
                    <Text style={styles.secondaryBtnText}>Demo sign-in (dev)</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* ─── STEP 2: OTP Verify ──────────── */}
            {step === 'otp' && (
              <View style={styles.stepContent}>
                <Text accessibilityRole="header" style={styles.stepHeading}>
                  {es ? 'Ingresa tu código.' : 'Enter your code.'}
                </Text>
                <Text style={styles.stepSubheading}>
                  {es ? 'Enviamos un código de 6 dígitos a ' : 'We sent a 6-digit code to '}
                  {phone}.
                </Text>

                <View style={styles.otpContainer}>
                  <TextInput
                    accessibilityLabel={es ? 'Código de verificación' : 'Verification code'}
                    textContentType="oneTimeCode"
                    autoComplete="one-time-code"
                    style={styles.otpInput}
                    placeholder="000000"
                    placeholderTextColor={colors.textMuted}
                    value={otpCode}
                    onChangeText={(text) => {
                      const cleaned = text.replace(/\D/g, '').slice(0, 6);
                      setOtpCode(cleaned);
                      // Auto-submit on 6 digits
                      if (cleaned.length === 6) {
                        void handleVerifyOTP(cleaned);
                      }
                    }}
                    keyboardType="number-pad"
                    autoFocus
                    maxLength={6}
                    editable={!loading}
                  />
                </View>

                {error && (
                  <Text accessibilityRole="alert" style={styles.errorText}>
                    {error}
                  </Text>
                )}

                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.primaryBtn, loading && styles.disabledBtn]}
                  onPress={() => void handleVerifyOTP(otpCode)}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                  ) : (
                    <Text style={styles.primaryBtnText}>{es ? 'Verificar →' : 'Verify →'}</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  style={[styles.secondaryBtn, otpCooldown > 0 && styles.disabledBtn]}
                  onPress={handleSendOTP}
                  disabled={otpCooldown > 0 || loading}
                >
                  <Text style={styles.secondaryBtnText}>
                    {es
                      ? otpCooldown > 0
                        ? `Reenviar en ${otpCooldown}s`
                        : 'Reenviar código'
                      : otpCooldown > 0
                        ? `Resend code in ${otpCooldown}s`
                        : 'Resend code'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.secondaryBtn}
                  disabled={loading}
                  onPress={() => {
                    setOtpCooldown(0);
                    setStep('phone');
                    setOtpCode('');
                    setError(null);
                  }}
                >
                  <Text style={styles.secondaryBtnText}>
                    {es ? 'Cambiar número de teléfono' : 'Change phone number'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ─── STEP 3: Goal ────────────────── */}
            {step === 'goal' && (
              <View style={styles.stepContent}>
                <Text accessibilityRole="header" style={styles.stepHeading}>
                  {es ? '¿Cuál es tu meta?' : "What's your goal?"}
                </Text>
                <Text style={styles.stepSubheading}>
                  {es
                    ? 'Esto nos ayuda a personalizar tu experiencia.'
                    : 'This helps us personalize your experience.'}
                </Text>

                <View style={styles.optionList}>
                  {GOALS.map((g) => (
                    <TouchableOpacity
                      accessibilityRole="button"
                      key={g.key}
                      style={[
                        styles.optionCard,
                        selectedGoal === g.key && styles.optionCardSelected,
                      ]}
                      onPress={() => handleGoalSelect(g.key)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.optionIcon}>{g.icon}</Text>
                      <View style={styles.optionText}>
                        <Text style={styles.optionLabel}>{es ? optionsEs[g.key][0] : g.label}</Text>
                        <Text style={styles.optionSub}>{es ? optionsEs[g.key][1] : g.sub}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* ─── STEP 4: Experience ──────────── */}
            {step === 'experience' && (
              <View style={styles.stepContent}>
                <Text accessibilityRole="header" style={styles.stepHeading}>
                  {es ? '¿Cuál es tu nivel?' : 'Experience level?'}
                </Text>
                <Text style={styles.stepSubheading}>
                  {es
                    ? 'Adaptaremos las sugerencias a tu nivel.'
                    : "We'll adjust suggestions to match your level."}
                </Text>

                {error && (
                  <>
                    <Text accessibilityRole="alert" style={styles.errorText}>
                      {error}
                    </Text>
                    <TouchableOpacity
                      accessibilityRole="button"
                      onPress={() => router.replace('/(tabs)')}
                      style={styles.secondaryBtn}
                    >
                      <Text style={styles.secondaryBtnText}>
                        {es ? 'Continuar sin guardar' : 'Continue without saving'}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
                <View style={styles.optionList}>
                  {EXPERIENCE_LEVELS.map((e) => (
                    <TouchableOpacity
                      accessibilityRole="button"
                      key={e.key}
                      style={[
                        styles.optionCard,
                        selectedExperience === e.key && styles.optionCardSelected,
                      ]}
                      onPress={() => handleExperienceSelect(e.key)}
                      disabled={loading}
                      activeOpacity={0.7}
                    >
                      <View style={styles.optionText}>
                        <Text style={styles.optionLabel}>{es ? optionsEs[e.key][0] : e.label}</Text>
                        <Text style={styles.optionSub}>{es ? optionsEs[e.key][1] : e.sub}</Text>
                      </View>
                      {loading && selectedExperience === e.key && (
                        <ActivityIndicator color={colors.primary} size="small" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}

// ─── Styles ──────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  // Brand block (serif wordmark + energy-ribbon rule + tagline)
  brandBlock: {
    alignItems: 'center',
    marginBottom: 32,
  },
  wordmark: {
    fontFamily: typography.fontSerifBold,
    fontSize: 34,
    letterSpacing: 8,
    color: colors.text,
    textAlign: 'center',
  },
  wordmarkRule: {
    height: 2,
    width: 120,
    marginTop: 12,
    marginBottom: 10,
    borderRadius: 1,
  },
  brandTagline: {
    fontFamily: typography.fontSemiBold,
    fontSize: 10,
    letterSpacing: 3,
    color: colors.textMuted,
  },
  // Progress
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 40,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceElevated,
  },
  progressDotActive: {
    backgroundColor: colors.primary,
    width: 24,
  },
  // Step content
  stepContent: {
    flex: 1,
  },
  stepHeading: {
    fontFamily: typography.fontSerif,
    fontSize: 30,
    lineHeight: 38,
    color: colors.text,
    marginBottom: 8,
  },
  stepSubheading: {
    fontFamily: typography.fontRegular,
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 32,
  },
  // Inputs
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontFamily: typography.fontSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: typography.fontRegular,
    color: colors.text,
  },
  // OTP
  otpContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  otpInput: {
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 20,
    fontSize: 32,
    fontFamily: typography.fontMonoBold,
    color: colors.text,
    textAlign: 'center',
    letterSpacing: 12,
    width: '100%',
    maxWidth: 280,
    shadowColor: colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  // Options (goal / experience)
  optionList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 18,
    gap: 16,
  },
  optionCardSelected: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.primarySubtle,
  },
  optionIcon: {
    fontSize: 28,
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontFamily: typography.fontSemiBold,
    color: colors.text,
  },
  optionSub: {
    fontSize: 13,
    fontFamily: typography.fontRegular,
    color: colors.textSecondary,
    marginTop: 2,
  },
  // Buttons
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  primaryBtnText: {
    color: colors.textOnAccent,
    fontSize: 14,
    fontFamily: typography.fontSemiBold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  secondaryBtn: {
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 8,
  },
  secondaryBtnText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: typography.fontSemiBold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    fontFamily: typography.fontRegular,
    textAlign: 'center',
    marginBottom: 16,
  },
});
