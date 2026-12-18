'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { createClient } from '@/lib/supabase/client';
import type { WeightUnit } from '@/lib/weight';

interface MemberInfo {
  id: string;
  user_id: string | null;
  display_name: string;
  first_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  smartgym_score: number;
  current_streak: number;
  primary_goal: string | null;
  experience_level: string | null;
  gym_id: string;
}

interface GymInfo {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
}

interface MemberContextValue {
  member: MemberInfo | null;
  gym: GymInfo | null;
  weightUnit: WeightUnit;
  loading: boolean;
  unavailable: boolean;
  retry: () => void;
  /**
   * Push a freshly-saved weight unit into the context so every consumer
   * re-renders immediately (no reload needed after changing it in settings).
   */
  updateWeightUnit: (unit: WeightUnit) => void;
}

const MemberCtx = createContext<MemberContextValue>({
  member: null,
  gym: null,
  weightUnit: 'lbs',
  loading: true,
  unavailable: false,
  retry: () => {},
  updateWeightUnit: () => {},
});

export function useMember() {
  return useContext(MemberCtx);
}

/**
 * Convenience hook — returns the signed-in member's preferred weight unit.
 * Falls back to 'lbs' before the context hydrates, so display code never
 * sees `undefined` and can format synchronously on first render.
 */
export function useWeightUnit(): WeightUnit {
  return useContext(MemberCtx).weightUnit;
}

interface MemberProviderProps {
  children: ReactNode;
}

export function MemberProvider({ children }: MemberProviderProps) {
  const [member, setMember] = useState<MemberInfo | null>(null);
  const [gym, setGym] = useState<GymInfo | null>(null);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lbs');
  const [loading, setLoading] = useState(true);
  const [unavailable, fail] = useState(false);
  const [version, refresh] = useState(0);
  const retry = useCallback(() => refresh((n) => n + 1), []);

  useEffect(() => {
    let stale = false;
    const supabase = createClient();
    let identity: string | null | undefined;
    setLoading(true);
    fail(false);
    setMember(null);
    setGym(null);
    setWeightUnit('lbs');

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (stale || identity === undefined || identity === (session?.user.id ?? null)) return;
      stale = true;
      setMember(null);
      setGym(null);
      setLoading(true);
      retry();
    });

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (stale) return;
      identity = session?.user.id ?? null;
      if (!session?.user) {
        setLoading(false);
        return;
      }

      const { data: memberRow, error } = await supabase
        .from('members')
        .select(
          'id, user_id, display_name, first_name, avatar_url, phone, smartgym_score, current_streak, primary_goal, experience_level, gym_id',
        )
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (stale) return;
      if (error) throw error;
      if (!memberRow) {
        setLoading(false);
        return;
      }

      setMember(memberRow);

      // A missing logo or unavailable unit setting must not lock members out.
      const [gymResult, settingsResult] = await Promise.allSettled([
        supabase
          .from('gyms')
          .select('id, name, slug, logo_url')
          .eq('id', memberRow.gym_id)
          .single(),
        supabase
          .from('member_settings')
          .select('weight_unit')
          .eq('member_id', memberRow.id)
          .maybeSingle(),
      ]);

      if (stale) return;
      if (gymResult.status === 'fulfilled' && gymResult.value.data) setGym(gymResult.value.data);
      const unit =
        settingsResult.status === 'fulfilled' ? settingsResult.value.data?.weight_unit : null;
      if (unit === 'kg' || unit === 'lbs') setWeightUnit(unit);
      setLoading(false);
    })().catch(() => {
      if (!stale) {
        fail(true);
        setLoading(false);
      }
    });
    return () => {
      stale = true;
      subscription.unsubscribe();
    };
  }, [version, retry]);

  const updateWeightUnit = useCallback((unit: WeightUnit) => {
    if (unit === 'kg' || unit === 'lbs') setWeightUnit(unit);
  }, []);

  const value = useMemo(
    () => ({ member, gym, weightUnit, loading, unavailable, retry, updateWeightUnit }),
    [member, gym, weightUnit, loading, unavailable, retry, updateWeightUnit],
  );

  return <MemberCtx.Provider value={value}>{children}</MemberCtx.Provider>;
}
