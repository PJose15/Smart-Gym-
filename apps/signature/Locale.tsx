import React, { createContext, useContext, type ReactNode } from 'react';
import type { Kit } from './kit';
export const Locale = createContext({ es: false, large: false });
const phrases: Record<string, string> = {
  'Syncing your journal…': 'Sincronizando tu diario…',
  '1 set': '1 serie',
  'Retry device save': 'Reintentar guardado local',
  'Set not saved. Check device storage and try again.':
    'No se guardó la serie. Verifica el espacio del dispositivo y vuelve a intentarlo.',
  'Device storage is full or unavailable. Sync before closing.':
    'Almacenamiento lleno o no disponible. Sincroniza antes de cerrar.',
  'The draft changed. Check your sets before retrying.':
    'El borrador cambió. Verifica tus series antes de reintentar.',
  'Cloud copy is older. Keeping your device copy.':
    'La versión en la nube es anterior. Conservamos la del dispositivo.',
  'Another device saved a newer version. Review both copies before replacing either.':
    'Otro dispositivo guardó una versión más reciente. Revisa las dos antes de reemplazar una.',
  Train: 'Entrenar',
  '‹ Train': '‹ Entrenar',
  Search: 'Buscar',
  Sync: 'Sincronizar',
  'Sync pending': 'Por sincronizar',
  Agenda: 'Agenda',
  You: 'Tú',
  Week: 'Semana',
  Routines: 'Rutinas',
  Routine: 'Rutina',
  Equipment: 'Equipos',
  History: 'Historial',
  Coach: 'Entrenador',
  Community: 'Comunidad',
  Workout: 'Entrenamiento',
  Builder: 'Editor',
  Schedule: 'Programar',
  Match: 'Vincular',
  Program: 'Programa',
  Review: 'Revisar',
  Recap: 'Resumen',
  'Free workout': 'Entrenamiento libre',
  'Your training': 'Tu entrenamiento',
  'Train your way': 'Entrena a tu manera',
  'This week': 'Esta semana',
  'Start free workout': 'Entrenar sin plan',
  'Review lineup': 'Revisar ejercicios',
  'Start planned visit': 'Iniciar visita',
  'Resume workout': 'Continuar entrenamiento',
  Freestyle: 'Libre',
  'Build a workout': 'Crear entrenamiento',
  'Log past workout': 'Registrar entrenamiento anterior',
  'Find a machine →': 'Buscar máquina →',
  'My program': 'Mi programa',
  'Program recap': 'Resumen del programa',
  'Weekly highlights →': 'Resumen semanal →',
  'Trends & milestones': 'Tendencias y logros',
  Rest: 'Descanso',
  'Ready for the next set': 'Todo listo para la próxima serie',
  Skip: 'Omitir',
  Next: 'Siguiente',
  Previous: 'Anterior',
  Recovery: 'Recuperación',
  'Weekly goals': 'Metas semanales',
  'Weekly sets': 'Series semanales',
  'Weekly goal reached': 'Meta semanal alcanzada',
  'Training days per week': 'Días de entrenamiento por semana',
  Trends: 'Tendencias',
  Milestones: 'Logros',
  Sessions: 'Sesiones',
  'All training': 'Todo',
  'Machine only': 'Solo máquinas',
  'Exercise or muscle': 'Ejercicio o músculo',
  'Weekly totals': 'Totales semanales',
  'View evidence': 'Ver entrenamiento',
  Baseline: 'Referencia',
  'Personal best': 'Récord personal',
  'No previous period to compare': 'Sin período anterior para comparar',
  'No training in this range. Try a different exercise or period.':
    'No hay entrenamientos. Prueba otro ejercicio o período.',
  'No new records this period.': 'Sin récords nuevos en este período.',
  'Compare equal reps on the same exercise. Machine and personal records stay separate. Your first result is a baseline.':
    'Compara el mismo ejercicio y repeticiones. Los registros de máquinas y personales van por separado. Tu primer resultado sirve de referencia.',
  On: 'Sí',
  Off: 'No',
  Save: 'Guardar',
  Confirm: 'Confirmar',
  Remove: 'Eliminar',
  Start: 'Comenzar',
  Cancel: 'Cancelar',
  Open: 'Abrir',
  Pin: 'Fijar',
  Unpin: 'Desfijar',
  Today: 'Hoy',
  Tomorrow: 'Mañana',
  'Next week': 'Próxima semana',
  Reps: 'Repeticiones',
  Bodyweight: 'Peso corporal',
  'Add set': 'Añadir serie',
  Exercise: 'Ejercicio',
  'Exercise or machine': 'Ejercicio o máquina',
  Load: 'Peso',
  'Machine settings': 'Ajustes de la máquina',
  'Repeat last set': 'Repetir última serie',
  'Save changes': 'Guardar cambios',
  'Workout name': 'Nombre del entrenamiento',
  'Training notes': 'Notas de entrenamiento',
  'From notes': 'Desde notas',
  'Manual sets': 'Series manuales',
  'Add to draft': 'Añadir al borrador',
  'Personal log': 'Registro personal',
  'Past workout': 'Entrenamiento anterior',
  'Review summary': 'Revisar resumen',
  'Review workout': 'Revisar entrenamiento',
  'Confirm and save': 'Confirmar y guardar',
  'Undo and edit': 'Deshacer y editar',
  'Summary only': 'Solo resumen',
  'How did it feel?': '¿Cómo te sentiste?',
  Easy: 'Fácil',
  'On target': 'Según lo previsto',
  Hard: 'Difícil',
  'Personal history only. No points or gym records.':
    'Solo para tu historial personal. No suma puntos ni récords del gimnasio.',
  'Add individual sets or notes': 'Añadir series o notas',
  Minutes: 'Minutos',
  optional: 'opcional',
  Time: 'Hora',
  Date: 'Fecha',
  Duration: 'Duración',
  Weeks: 'Semanas',
  'Discard draft': 'Descartar borrador',
  'Confirm discard': 'Confirmar descarte',
  'Adjust time': 'Ajustar tiempo',
  'Switch machine': 'Cambiar máquina',
  'Reschedule remaining': 'Reprogramar lo pendiente',
  'Linked on save': 'Vincular al guardar',
  'Link to': 'Vincular a',
  Breakdown: 'Detalles',
  Replay: 'Repetir',
  'Search history': 'Buscar en el historial',
  'View history': 'Ver historial',
  'Save as routine': 'Guardar como rutina',
  'Personal workout': 'Entrenamiento personal',
  'Machine session': 'Sesión en máquina',
  'Private summary': 'Resumen privado',
  'Share summary…': 'Compartir resumen…',
  Caption: 'Descripción',
  Preview: 'Vista previa',
  'Share or copy': 'Compartir o copiar',
  'Review gym post': 'Revisar publicación',
  'Post to gym': 'Publicar en el gimnasio',
  Machine: 'Máquina',
  Personal: 'Personal',
  Summary: 'Resumen',
  'Visit recorded': 'Visita registrada',
  Volume: 'Volumen',
  'Review correction': 'Revisar cambio',
  'Confirm correction': 'Confirmar cambio',
  Before: 'Antes',
  After: 'Después',
  'Retry missing data': 'Volver a cargar datos',
  'Try again': 'Intentar de nuevo',
  'Auto sync': 'Sincronización automática',
  'Personal journal': 'Diario personal',
  'Machine queue': 'Series pendientes',
  'Retry pending sets': 'Reintentar series pendientes',
  'No pending machine sets': 'Sin series pendientes',
  'Sync changes': 'Sincronizar cambios',
  'Refresh from cloud': 'Actualizar desde la nube',
  'Save on this device': 'Guardar en este dispositivo',
  'View agenda': 'Ver agenda',
  'Plan a first week': 'Planificar la primera semana',
  'Your next seven days': 'Tus próximos siete días',
  'Review week': 'Revisar semana',
  'Confirm week': 'Confirmar semana',
  'Edit week': 'Editar semana',
  'Undo scheduling': 'Deshacer programación',
  'Schedule a routine': 'Programar una rutina',
  Once: 'Una vez',
  'Only this visit': 'Solo esta visita',
  'This and following': 'Esta y las siguientes',
  'Confirm schedule': 'Confirmar horario',
  'Edit details': 'Editar detalles',
  'Move visit': 'Mover visita',
  'Skip once': 'Omitir una vez',
  'Confirm removal': 'Confirmar eliminación',
  'Select workout': 'Elegir entrenamiento',
  'Confirm link': 'Confirmar vínculo',
  'Add past workout': 'Añadir entrenamiento anterior',
  Prepare: 'Preparar',
  'Use machines': 'Usar máquinas',
  'Full program →': 'Programa completo →',
  'Profile & Training DNA': 'Perfil y ADN de entrenamiento',
  'Settings & privacy': 'Configuración y privacidad',
  'Updates & history': 'Avisos e historial',
  'Training goals': 'Metas de entrenamiento',
  'Privacy & reminders': 'Privacidad y recordatorios',
  'Training digest': 'Resumen de entrenamiento',
  daily: 'Diario',
  weekly: 'Semanal',
  off: 'Desactivado',
  'Quiet hours': 'Horario de silencio',
  'Save reminders': 'Guardar recordatorios',
  'Use device time zone': 'Usar zona horaria del dispositivo',
  'Show open visits in Train': 'Mostrar visitas pendientes',
  'Join leaderboard': 'Participar en la clasificación',
  'Post personal bests': 'Publicar récords',
  'Post achievements': 'Publicar logros',
  'Post streaks': 'Publicar rachas',
  'Share workouts with trainer': 'Compartir entrenamientos con el entrenador',
  'Share weight with trainer': 'Compartir peso con el entrenador',
  'My shared workouts': 'Mis entrenamientos compartidos',
  'Remove post': 'Eliminar publicación',
  'Group challenges': 'Retos en grupo',
  'Activity & reactions': 'Actividad y reacciones',
  'Club overview': 'Mi gimnasio',
  'View leaderboard': 'Ver clasificación',
  'Sharing & league settings': 'Privacidad y clasificación',
  'Your club': 'Tu gimnasio',
  'Recent activity': 'Actividad reciente',
  'Refresh activity': 'Actualizar actividad',
  Conversation: 'Conversación',
  'View messages': 'Ver mensajes',
  'Refresh messages': 'Actualizar mensajes',
  'Send reply': 'Enviar respuesta',
  'Connecting…': 'Conectando…',
  'Current personal target': 'Meta personal actual',
  'Next targets': 'Próximas metas',
  'Accept target': 'Aceptar meta',
  'Keep current': 'Mantener actual',
  'Compare target': 'Comparar meta',
  Briefing: 'Resumen',
  'Coach updates': 'Novedades del entrenador',
  Plan: 'Plan',
  'Your coaching': 'Tu asesoría',
  'Your previous workout is still open. Finish it or discard it before starting another.':
    'Termina o descarta el entrenamiento abierto antes de comenzar otro.',
  sets: 'series',
  days: 'días',
  entries: 'registros',
  weeks: 'semanas',
  sessions: 'sesiones',
  volume: 'volumen',
  minutes: 'minutos',
  visits: 'visitas',
  routines: 'rutinas',
  reps: 'repeticiones',
  'sets saved': 'series guardadas',
  'New routine': 'Nueva rutina',
  'Routine name': 'Nombre de la rutina',
  'Search routines': 'Buscar rutinas',
  Remix: 'Adaptar',
  'Save routine': 'Guardar rutina',
  'Choose your load': 'Elige el peso',
  'Up next': 'A continuación',
  'Load preference': 'Unidad de peso',
  'Default rest': 'Descanso predeterminado',
  'Workout, section or equipment': 'Entrenamiento, sección o equipo',
};
export const exerciseNames: Record<string, string> = {
  'bench press': 'Press de banca',
  'chest press': 'Press de pecho',
  'leg press': 'Prensa de piernas',
  'leg curl': 'Curl de piernas',
  'leg extension': 'Extensión de piernas',
  'lat pulldown': 'Jalón al pecho',
  row: 'Remo',
  'seated row': 'Remo sentado',
  squat: 'Sentadilla',
  deadlift: 'Peso muerto',
  'shoulder press': 'Press de hombros',
  treadmill: 'Caminadora',
  'pull-up': 'Dominada',
  'biceps curl': 'Curl de bíceps',
  chest: 'Pecho',
  back: 'Espalda',
  legs: 'Piernas',
  shoulders: 'Hombros',
};
export function bilingual(s: string) {
  const es = exerciseNames[s.trim().toLowerCase()];
  return es ? es + ' / ' + s : s;
}
export function label(s: string): string {
  const t = s.trim();
  if (!t) return s;
  if (phrases[t]) return s.replace(t, phrases[t]);
  if (t.includes(' · ')) return s.split(' · ').map(label).join(' · ');
  if (/^\d{4}-\d{2}-\d{2}$/.test(t))
    return new Date(t + 'T12:00:00').toLocaleDateString('es-PR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  if (/^(Set|Edit|Correct set|Editing set|Day|Week|Resume|Reply to|Rest) /.test(t)) {
    const prefix = t.match(
      /^(Set|Edit|Correct set|Editing set|Day|Week|Resume|Reply to|Rest) /,
    )![1];
    return s.replace(
      prefix,
      (
        {
          Set: 'Serie',
          Edit: 'Editar',
          'Correct set': 'Corregir serie',
          'Editing set': 'Editando serie',
          Day: 'Día',
          Week: 'Semana',
          Resume: 'Continuar',
          'Reply to': 'Responder a',
          Rest: 'Descanso',
        } as Record<string, string>
      )[prefix],
    );
  }
  return s.replace(
    /^(\s*[+\d.,/ ]+)(sets saved|sets|days|weeks|entries|visits|reps|sessions)\b/,
    (m, n, k) => n + phrases[k],
  );
}
function local(children: ReactNode): ReactNode {
  if (Array.isArray(children)) return children.map(local);
  return typeof children === 'string' ? label(children) : children;
}
// Keep the component identities stable as preferences change, preserving focused fields and drafts.
export function localized(base: Kit): Kit {
  function Text(p: React.ComponentProps<Kit['T']>) {
    const { es, large } = useContext(Locale);
    return (
      <base.T {...p} large={large}>
        {es && !p.literal ? local(p.children) : p.children}
      </base.T>
    );
  }
  function Button(p: React.ComponentProps<Kit['Button']>) {
    const { es, large } = useContext(Locale);
    return (
      <base.Button {...p} large={large}>
        {es ? local(p.children) : p.children}
      </base.Button>
    );
  }
  function Field(p: React.ComponentProps<Kit['Field']>) {
    const { es, large } = useContext(Locale);
    return (
      <base.Field
        {...p}
        large={large}
        label={es ? label(p.label) : p.label}
        placeholder={es && p.placeholder ? label(p.placeholder) : p.placeholder}
      />
    );
  }
  return { ...base, T: Text, Button, Field };
}
