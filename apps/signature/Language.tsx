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
  // Member settings and notification controls.
  Back: 'Volver',
  'Local time': 'Hora local',
  From: 'Desde',
  Until: 'Hasta',
  'Choose an hour': 'Elige una hora',
  Cancel: 'Cancelar',
  Settings: 'Ajustes',
  'Loading settings...': 'Cargando ajustes…',
  'Loading...': 'Cargando…',
  'Go back': 'Volver',
  'Change profile photo': 'Cambiar foto de perfil',
  Edit: 'Editar',
  'Edit Profile': 'Editar perfil',
  'Full Name': 'Nombre completo',
  'Enter your full name': 'Escribe tu nombre completo',
  Save: 'Guardar',
  'Edit name': 'Editar nombre',
  'Set your name': 'Añade tu nombre',
  Preferences: 'Preferencias',
  'Weight Unit': 'Unidad de peso',
  'Weight unit kilograms': 'Peso en kilogramos',
  'Weight unit pounds': 'Peso en libras',
  Notifications: 'Notificaciones',
  'Notifications on': 'Activar notificaciones',
  'Notifications off': 'Desactivar notificaciones',
  On: 'Sí',
  Off: 'No',
  'PRs & records': 'Marcas personales',
  'Achievements & streaks': 'Logros y rachas',
  'Level ups': 'Cambios de nivel',
  'Challenges & leaderboard': 'Retos y clasificación',
  'Trainer notes & check-ins': 'Notas y seguimiento del entrenador',
  'New programs': 'Programas nuevos',
  'Gym feed activity': 'Actividad del gimnasio',
  'Quiet Hours': 'Horario de silencio',
  'Enable quiet hours': 'Activar horario de silencio',
  'Training Profile': 'Perfil de entrenamiento',
  Goal: 'Objetivo',
  Experience: 'Experiencia',
  Units: 'Unidades',
  'Preferred Rep Range (optional)': 'Repeticiones preferidas (opcional)',
  Limitations: 'Limitaciones',
  'Save Training Profile': 'Guardar perfil de entrenamiento',
  Account: 'Cuenta',
  'Sign Out': 'Cerrar sesión',
  Strength: 'Fuerza',
  Hypertrophy: 'Hipertrofia',
  Endurance: 'Resistencia',
  'General Fitness': 'Condición física general',
  Beginner: 'Principiante',
  Intermediate: 'Intermedio',
  Advanced: 'Avanzado',
  'Knee Sensitive': 'Rodillas sensibles',
  'Lower Back Sensitive': 'Zona lumbar sensible',
  'Shoulder Sensitive': 'Hombros sensibles',
  'Wrist Sensitive': 'Muñecas sensibles',
  'Neck Sensitive': 'Cuello sensible',
  Min: 'Mín.',
  Max: 'Máx.',
  'Push unavailable': 'Avisos no disponibles',
  'Your preference was saved. Check notification permissions or use the in-app inbox on this device.':
    'Guardamos tu preferencia. Revisa los permisos de notificación o usa la bandeja de entrada de la aplicación.',
  'Could not save notifications': 'No se guardaron las notificaciones',
  'Check your connection and try again.': 'Revisa tu conexión e inténtalo de nuevo.',
  'Invalid Range': 'Rango no válido',
  'Both min and max reps must be set, or both left empty.':
    'Completa ambos valores o deja los dos en blanco.',
  'Rep range must be between 1-30, and min must be <= max.':
    'Elige entre 1 y 30 repeticiones. El mínimo no puede ser mayor que el máximo.',
  Saved: 'Guardado',
  'Training profile updated successfully.': 'Se actualizó tu perfil de entrenamiento.',
  Error: 'Error',
  'Failed to save training profile.': 'No se pudo guardar tu perfil de entrenamiento.',
  'Permission Required': 'Se necesita permiso',
  'Please allow access to your photo library.': 'Permite el acceso a tus fotos.',
  'Upload Failed': 'Error al subir la foto',
  'Could not upload avatar.': 'No se pudo subir la foto de perfil.',
  'Are you sure you want to sign out?': '¿Quieres cerrar sesión?',
  'Could not load notifications': 'No se pudieron cargar tus notificaciones.',
  'Failed to load settings': 'No se pudieron cargar los ajustes.',
  'Failed to update name': 'No se pudo actualizar tu nombre.',
  'Units & Format': 'Unidades y formato',
  'Date Format': 'Formato de fecha',
  Privacy: 'Privacidad',
  'Profile visible to others': 'Perfil visible para otras personas',
  'Show on leaderboard': 'Aparecer en la clasificación',
  'Share achievements to feed': 'Publicar mis logros',
  'Share PRs to feed': 'Publicar mis marcas personales',
  'Show streak publicly': 'Mostrar mi racha públicamente',
  'Trainer Sharing': 'Datos compartidos con mi entrenador',
  'Share body weight with trainer': 'Compartir mi peso con mi entrenador',
  'Share workouts with trainer': 'Compartir mis entrenamientos con mi entrenador',
  'Show body weight on profile': 'Mostrar mi peso en mi perfil',
  'Settings saved!': 'Ajustes guardados',
  'Failed to save.': 'No se guardaron los cambios.',
  'Network error. Check your connection and try again.': 'Revisa tu conexión e inténtalo de nuevo.',
  'Saving...': 'Guardando…',
  'Save Settings': 'Guardar ajustes',
  'Could not sign out. Try again.': 'No se pudo cerrar la sesión. Inténtalo de nuevo.',
  'Invalid QR code. Please scan a Nexera machine QR code.':
    'Código QR no válido. Escanea el código de una máquina de Nexera.',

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
