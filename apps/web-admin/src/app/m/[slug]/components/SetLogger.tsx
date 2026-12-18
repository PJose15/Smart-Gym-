'use client';

import { useState, useEffect } from 'react';
import { useScanFlowStore } from '@/lib/stores/scanFlowStore';
import { getPendingSets } from '@/lib/stores/offlineQueueStore';
import { useSessionManager } from '@/lib/hooks/useSessionManager';
import { usePRDetection } from '@/lib/hooks/usePRDetection';
import { getPRCelebrationTier, type PRCelebrationTier } from '@/lib/pr/getPRCelebrationTier';
import { launchBottomConfetti } from '@/lib/ui/confetti';
import { ProgressiveSetForm } from '@/components/scan/ProgressiveSetForm';
import { PRCelebration } from './PRCelebration';
import { PRBottomSheet } from '@/components/scan/PRBottomSheet';

export function SetLogger() {
  const { machine, member, goTo, programContext, setProgramContext } = useScanFlowStore();
  const unit = member?.weight_unit ?? 'lbs';
  const prDetection = usePRDetection();
  const session = useSessionManager();

  const [warning, warn] = useState('');
  const [deadline, rest] = useState(0);
  const [clock, tick] = useState(Date.now);
  const key = member && machine ? 'rest:' + member.id + ':' + machine.gym_id : '';
  useEffect(() => {
    if (key)
      try {
        rest(Number(localStorage.getItem(key)) || 0);
      } catch {
        /* Private browsing may disable persisted timers. */
      }
  }, [key]);
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => {
      const now = Date.now();
      tick(now);
      if (deadline <= now) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  function timer(seconds: number) {
    const end = seconds ? Date.now() + 1000 * seconds : 0;
    tick(Date.now());
    rest(end);
    if (key)
      try {
        localStorage.setItem(key, String(end));
      } catch {
        /* Private browsing may disable persisted timers. */
      }
  }
  async function finish() {
    try {
      const waiting = await getPendingSets();
      if (
        waiting.some(
          (q) =>
            q.member_id === member?.id &&
            q.machine_id === machine?.id &&
            q.session_date === session.sessionDate,
        )
      ) {
        warn('Pending sets still need to sync. Reconnect before finishing.');
        return;
      }
    } catch {
      if (!session.sessionId) {
        warn('No confirmed session yet. Check your connection.');
        return;
      }
    }
    if (session.sessionId) {
      timer(0);
      goTo('complete');
    } else warn('Waiting for confirmation. Check your connection.');
  }
  const [activeTier, setActiveTier] = useState<PRCelebrationTier>('none');

  // Fetch program context on mount
  useEffect(() => {
    if (!member?.id || !machine?.id) return;
    fetch(`/api/programs/active?member_id=${member.id}&machine_id=${machine.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data) setProgramContext(data);
      })
      .catch(() => {
        /* non-critical */
      });
  }, [member?.id, machine?.id, setProgramContext]);

  const handleSetLogged = async (set: { weight_lbs: number; reps: number; rpe: number | null }) => {
    const result = await session.logSet({
      weight_lbs: set.weight_lbs,
      reps: set.reps,
      rpe: set.rpe,
    });

    if (!result) {
      throw new Error('Failed to log set');
    }

    timer(90);
    warn(result.queued ? 'Saved on device. Waiting for connection.' : '');
    if (result.queued || result.replayed) return result;

    // Check for PR and decide celebration tier
    if (machine && member) {
      const pr = await prDetection.checkPR({
        session_id: result.session_id,
        member_id: member.id,
        machine_id: machine.id,
        weight_lbs: set.weight_lbs,
        reps: set.reps,
      });

      const tier = getPRCelebrationTier(pr);
      setActiveTier(tier);
      if (tier === 'sheet') {
        launchBottomConfetti();
      }
    }

    return result;
  };

  if (!machine) return null;

  const targetReps = programContext?.target_exercise?.default_reps ?? null;

  // Resolve the member's preferred display unit. The scan store is populated
  // by /api/auth/verify which always includes weight_unit (defaults to 'lbs').
  const weightUnit = member?.weight_unit ?? 'lbs';

  // Display-unit step. useSessionManager's increment is lbs-native
  // (5 for upper body, 10 for lower). Map to the closest clean metric step.
  const displayIncrement =
    weightUnit === 'kg' ? (session.weightIncrement >= 10 ? 5 : 2.5) : session.weightIncrement;

  return (
    <div className="set-logger-wrapper">
      {/* Header */}
      <div className="set-logger-header">
        <h2 className="set-logger-machine-name">{machine.name}</h2>
        {member && (
          <p className="set-logger-member-info">
            {member.first_name || member.display_name} — Set {session.setsCount + 1}
          </p>
        )}
      </div>

      {session.error && <p role="status">{session.error}</p>}
      {/* Program context banner */}
      {programContext?.machine_in_plan && programContext.target_exercise && (
        <div className="set-logger-program-banner">
          <span className="set-logger-program-title">Program: {programContext.title}</span>
          {' — '}
          {programContext.target_exercise.exercise_name}
          {': '}
          {programContext.target_exercise.default_sets}x
          {programContext.target_exercise.default_reps}
          <span className="set-logger-program-week">
            Week {programContext.week_number}, Day {programContext.day_number}
          </span>
        </div>
      )}

      {warning && <p role="status">{warning}</p>}
      {deadline > 0 && (
        <div className="signature-shortcuts">
          <strong>
            {deadline > clock
              ? 'Rest · ' + Math.ceil((deadline - clock) / 1000) + 's'
              : 'Ready for the next set'}
          </strong>
          {[30, 60, 90, 120].map((s) => (
            <button key={s} onClick={() => timer(s)}>
              {s}s
            </button>
          ))}
          <button onClick={() => timer(0)}>Skip</button>
        </div>
      )}
      {/* Progressive Set Form — one step at a time */}
      <ProgressiveSetForm
        suggestion={session.suggestion}
        targetReps={targetReps}
        onSetLogged={handleSetLogged}
        setNumber={session.setsCount + 1}
        previousSets={session.sets}
        weightIncrement={displayIncrement}
        weightUnit={weightUnit}
        loading={session.loading}
        onDone={() => void finish()}
        machineName={machine.name}
      />

      {/* PR Celebration — Tier 1: full-screen overlay */}
      {prDetection.activePR && activeTier === 'full' && machine && (
        <PRCelebration
          pr={prDetection.activePR}
          machineName={machine.name}
          weightUnit={unit}
          onDismiss={() => {
            prDetection.dismissPR();
            setActiveTier('none');
          }}
        />
      )}

      {/* PR Celebration — Tier 2: bottom sheet */}
      {prDetection.activePR && activeTier === 'sheet' && machine && (
        <PRBottomSheet
          prResult={prDetection.activePR}
          machineName={machine.name}
          weightUnit={unit}
          onDismiss={() => {
            prDetection.dismissPR();
            setActiveTier('none');
          }}
        />
      )}
    </div>
  );
}
