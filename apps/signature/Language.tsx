import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';

export type Language = 'es' | 'en';
type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};
const key = 'signature:language';
const Context = createContext({ es: false, setLanguage: (_language: Language) => {} });
export function LanguageProvider({ storage, children }: { storage: Storage; children: ReactNode }) {
  const [language, show] = useState<Language>('en');
  const selected = useRef(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    void storage
      .getItem(key)
      .catch(() => null)
      .then((saved) => {
        if (!active || selected.current) return;
        if (saved === 'es' || saved === 'en') show(saved);
        else if (
          typeof Intl !== 'undefined' &&
          /^es(-|$)/i.test(Intl.DateTimeFormat().resolvedOptions().locale)
        )
          show('es');
      });
    return () => {
      active = false;
    };
  }, [storage]);
  const setLanguage = useCallback(
    (value: Language) => {
      selected.current = true;
      show(value);
      writes.current = writes.current.then(() => storage.setItem(key, value)).catch(() => {});
    },
    [storage],
  );
  const value = useMemo(() => ({ es: language === 'es', setLanguage }), [language, setLanguage]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useLanguage = () => useContext(Context);

// Translate UI labels only. Keep exercise names, messages and other member data verbatim.
const headings: Record<string, string> = {
  'Find by name or QR code': 'Buscar por nombre o código QR',
  'Open settings': 'Abrir ajustes',
  'Open camera settings manually': 'Abre los ajustes de cámara del dispositivo',
  Today: 'Hoy',
  'Freestyle session': 'Sesión libre',
  'Start training →': 'Entrenar →',
  "Start today's workout →": 'Entrenar hoy →',
  "Review today's lineup →": 'Ver los ejercicios de hoy →',
  'View full program →': 'Ver el programa completo →',
  "Today's Sessions": 'Sesiones de hoy',
  'Scan a machine QR code to start your session. No plan needed.':
    'Escanea el código QR de una máquina para comenzar sin un plan.',
  'Scan any machine to start logging. No plan needed.':
    'Escanea una máquina para comenzar sin un plan.',
  'Workout in Progress': 'Entrenamiento en curso',
  'Continue Workout →': 'Continuar →',
  'All done for today!': '¡Listo por hoy!',
  'NEXT UP': 'A CONTINUACIÓN',
  'Open Scanner →': 'Abrir escáner →',
  'Open scanner': 'Abrir escáner',
  'View full program': 'Ver programa completo',
  TODAY: 'HOY',
  Momentum: 'Ritmo',
  'Day Streak': 'Días seguidos',
  'This Week': 'Esta semana',
  'Sessions/wk': 'Sesiones/sem',
  'PRs/mo': 'Récords/mes',
  'All Sessions': 'Sesiones',
  Activity: 'Actividad',
  Week: 'Semana',
  Coach: 'Entrenador',
  Community: 'Comunidad',
  'My Gym': 'Mi gimnasio',
  'Check-Ins': 'Mensajes',
  Readiness: 'Preparación',
  Recovery: 'Recuperación',
  'All training': 'Todo',
  History: 'Historial',
  'LEADERBOARD →': 'CLASIFICACIÓN →',
  'Your Progress': 'Tu progreso',
  Performance: 'Rendimiento',
  PERFORMANCE: 'RENDIMIENTO',
  Trends: 'Tendencias',
  'Personal Records': 'Récords personales',
  'Recent Workouts': 'Entrenamientos recientes',
  'Weekly Volume': 'Volumen semanal',
  'Last 30 Days': 'Últimos 30 días',
  'All-time machine totals · date filters apply to trends and recent results':
    'Totales históricos de máquinas · los filtros se aplican a las tendencias y los resultados recientes',
  All: 'Todo',
  Workouts: 'Sesiones',
  Volume: 'Volumen',
  'Avg / Week': 'Promedio semanal',
  Streak: 'Racha',
  You: 'Tú',
  Sync: 'Sincronizar',
  Overview: 'Resumen',
  Achievements: 'Logros',
  DNA: 'ADN',
  'Body Map': 'Mapa corporal',
  Sessions: 'Sesiones',
  Sets: 'Series',
  'Time in Gym': 'Tiempo en el gimnasio',
  SESSIONS: 'SESIONES',
  'Training Consistency': 'Constancia',
  'Most Used Machines': 'Máquinas más usadas',
  'Current Focus': 'Enfoque actual',
  Coaching: 'Entrenamiento',
  Current: 'Actual',
  Best: 'Mejor',
  'Keep training to unlock badges.': 'Sigue entrenando para ganar insignias.',
  Archetype: 'Arquetipo',
  'Dimensional Breakdown': 'Desglose por dimensión',
  'Building Your DNA': 'Creando tu ADN',
  'Performance DNA': 'ADN de rendimiento',
  'Recovery Telemetry': 'Recuperación muscular',
  'Complete some workouts to see your muscle recovery status.':
    'Entrena para ver tu estado de recuperación muscular.',
  'Requesting camera permission...': 'Solicitando acceso a la cámara…',
  'Camera Access Required': 'Se necesita acceso a la cámara',
  'Nexera needs your camera to scan QR codes on gym machines.':
    'Nexera usa la cámara para leer los códigos QR de las máquinas.',
  'Grant Permission': 'Permitir acceso',
  'Recently Used Machines': 'Máquinas recientes',
  'Did you know?': '¿Sabías que…?',
  'SCAN MACHINE': 'ESCANEAR MÁQUINA',
  'SCANNING…': 'ESCANEANDO…',
  'Point at a machine QR code': 'Apunta al código QR de una máquina',
  'scans today': 'escaneos hoy',
  'machines used': 'máquinas usadas',
  'Up next in your program': 'Siguiente en tu programa',
  'Scan Again': 'Escanear de nuevo',
  Retry: 'Reintentar',
  'No Workouts Yet': 'Aún no hay entrenamientos',
  'No sets recorded': 'Sin series',
  Set: 'Serie',
  Weight: 'Peso',
  Reps: 'Repeticiones',
  'View full history ›': 'Ver historial ›',
  'Complete your first workout to see progress':
    'Completa tu primer entrenamiento para ver tu progreso',
  'Sign In to Nexera': 'Ingresa a Nexera',
  'Sign In / Sign Up': 'Ingresar o registrarse',
  'Not signed in.': 'Inicia sesión.',
};
const english = (value: string) => value;
const spanish = (value: string) => headings[value] ?? value;
export function useHeading() {
  return useLanguage().es ? spanish : english;
}
