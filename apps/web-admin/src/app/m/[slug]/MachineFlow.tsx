'use client';

import { useEffect, useRef } from 'react';
import { useScanFlowStore } from '@/lib/stores/scanFlowStore';
import type { MachineData } from '@/lib/stores/scanFlowStore';
import { MachineLanding } from './components/MachineLanding';
import { AuthPhone } from './components/AuthPhone';
import { AuthOTP } from './components/AuthOTP';
import { OnboardGoal } from './components/OnboardGoal';
import { OnboardExperience } from './components/OnboardExperience';
import { WelcomeMoment } from './components/WelcomeMoment';
import { SetLogger } from './components/SetLogger';
import { SessionComplete } from './components/SessionComplete';
import { CelebrationManager } from '@/components/celebrations';
import { useOfflineSync } from '@/lib/hooks/useOfflineSync';

interface MachineFlowProps {
  machine: MachineData;
}

/**
 * Side-effect-only mount for the offline set-sync queue. useSessionManager
 * enqueues sets to IndexedDB on network failure; this drains that queue on
 * mount and on the browser 'online' event. No UI — the hook's returned state
 * is intentionally unused here.
 */
function OfflineSyncMount() {
  const {member,machine}=useScanFlowStore();
  useOfflineSync(member?.id,machine?.gym_id);
  return null;
}

export function MachineFlow({ machine }: MachineFlowProps) {
  const { step, setMachine, setScanTimestamp, member, scanEventId, setScanEventId } = useScanFlowStore();
  const scanEventFired = useRef(false);

  useEffect(() => {
    setMachine(machine);
    // Record when the scan page loaded (QR → page)
    setScanTimestamp(Date.now());
  }, [machine, setMachine, setScanTimestamp]);

  // Log scan event when user reaches the logging step (authenticated)
  useEffect(() => {
    if (step === 'logging' && member && !scanEventFired.current) {
      scanEventFired.current = true;
      fetch('/api/scan-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine_id: machine.id,
          member_id: member.id,
          gym_id: machine.gym_id,
          workout_mode: 'free',
          was_in_program: false,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.scan_event_id) {
            setScanEventId(data.scan_event_id);
          }
        })
        .catch(() => {
          // Non-critical analytics — don't block the flow
        });
    }
  }, [step, member, machine, setScanEventId, scanEventId]);

  const renderStep = () => {
    switch (step) {
      case 'landing':
        return <MachineLanding />;
      case 'auth_phone':
        return <AuthPhone />;
      case 'auth_otp':
        return <AuthOTP />;
      case 'onboard_goal':
        return <OnboardGoal />;
      case 'onboard_experience':
        return <OnboardExperience />;
      case 'welcome':
        return <WelcomeMoment />;
      case 'logging':
        return <SetLogger />;
      case 'complete':
        return <SessionComplete />;
      default:
        return <MachineLanding />;
    }
  };

  return (
    <>
      {renderStep()}
      {/* Achievement / level-up takeovers fired from SessionComplete —
          the scan flow lives outside the (member) layout, so the manager
          must be mounted here too. */}
      <CelebrationManager />
      {/* Drains the IndexedDB offline set queue on mount + reconnect so sets
          logged while offline actually sync. */}
      <OfflineSyncMount />
    </>
  );
}
