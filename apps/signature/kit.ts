import type { ComponentType, ReactNode } from 'react';
import type { Source } from './data';
import type { Lift, Unit } from '../../packages/utils/src/trainingJournal';

export const sections = [
  'Train',
  'Agenda',
  'Routines',
  'History',
  'Equipment',
  'Week',
  'Trends',
  'Coach',
  'Community',
  'You',
  'Sync',
] as const;
export type Page =
  | (typeof sections)[number]
  | 'Workout'
  | 'Review'
  | 'Recap'
  | 'Schedule'
  | 'Match'
  | 'Builder'
  | 'Program'
  | 'Search';
export type Destination =
  | 'program'
  | 'coaching'
  | 'community'
  | 'challenges'
  | 'league'
  | 'progress'
  | 'recovery'
  | 'profile'
  | 'settings'
  | 'scan'
  | 'alerts'
  | 'gym';
export type Kit = {
  Scanner?: ComponentType<{ station: (slug: string) => void; allowed: string[]; es: boolean }>;
  Brand?: ComponentType<{ club: import('./community').Club; full?: boolean }>;
  Meter?: ComponentType<{ fraction: number }>;
  Box: ComponentType<{ children: ReactNode; kind?: 'row' | 'card' | 'hero' | 'accent' | 'stack' }>;
  T: ComponentType<{
    large?: boolean;
    literal?: boolean;
    children: ReactNode;
    kind?: 'title' | 'label' | 'body' | 'muted' | 'stat' | 'sub' | 'notice';
  }>;
  Button: ComponentType<{
    large?: boolean;
    children: ReactNode;
    onPress: () => void;
    primary?: boolean;
    active?: boolean;
    disabled?: boolean;
  }>;
  Field: ComponentType<{
    large?: boolean;
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    numeric?: boolean;
    multi?: boolean;
  }>;
};
export type ConversationRequest = (url: string, body?: string) => Promise<Response | null>;
export type Props = {
  conversation?: ConversationRequest;
  kit: Kit;
  source: Source;
  queued?: () => Promise<import('./Logbook').Pending[]>;
  discardPending?: (id: string) => Promise<void>;
  replay?: () => Promise<unknown>;
  pending?: (date: string) => Promise<boolean>;
  initial: Page;
  unit: Unit;
  open: (to: Destination) => void;
  station: (slug: string) => void;
  scroll: () => void;
  share: (message: string) => void;
};
export const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
export const nowTime = () => new Date().toTimeString().slice(0, 5);
export const display = (n: number) => Math.round(n * 100) / 100;
export const prescription = (l: Lift) =>
  l.name + ' · ' + (l.load ? display(l.load) + ' ' + l.unit : 'BW') + ' × ' + l.reps;
export const liftList = (sets: Lift[]) => Array.from(new Set(sets.map((s) => s.name))).join(' · ');
