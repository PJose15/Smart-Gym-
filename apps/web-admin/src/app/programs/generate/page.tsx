'use client';

import { useEffect, useState, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { generateProgram } from '@nexera/ai-assist';
import type {
  GeneratedProgram,
  GeneratedProgramDay,
  ProgramGenerationInput,
} from '@nexera/ai-assist';
import { fetchGeneratedProgram } from '@/lib/aiService';
import { useStaffAuth } from '@/lib/useStaffAuth';
import { PageHeader } from '../../components/PageHeader';
import { AnimatedPage } from '../../components/AnimatedPage';

// ─── Types ──────────────────────────────────────────────

type Step = 'input' | 'preview' | 'saving';

interface MachineOption {
  id: string;
  name: string;
  target_muscles: string[];
  difficulty: string;
  equipment_type: string;
}

// ─── Styles ─────────────────────────────────────────────

const cardStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-raised)',
  borderRadius: 'var(--radius-md)' as unknown as number,
  padding: 24,
  border: '1px solid var(--color-border-subtle)',
  marginBottom: 20,
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 'var(--text-sm)' as unknown as number,
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  marginBottom: 6,
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  fontSize: 'var(--text-base)' as unknown as number,
  border: '1px solid var(--color-border-default)',
  borderRadius: 'var(--radius-md)' as unknown as number,
  boxSizing: 'border-box',
  outline: 'none',
  backgroundColor: 'var(--color-bg-elevated)',
  color: 'var(--color-text-primary)',
};

const selectStyle: CSSProperties = {
  ...inputStyle,
  backgroundColor: 'var(--color-bg-elevated)',
};

const fieldStyle: CSSProperties = { marginBottom: 16 };

const btnPrimaryStyle: CSSProperties = {
  padding: '12px 28px',
  fontSize: 'var(--text-base)' as unknown as number,
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  backgroundColor: 'var(--color-blue)',
  border: 'none',
  borderRadius: 'var(--radius-md)' as unknown as number,
  cursor: 'pointer',
};

const btnSecondaryStyle: CSSProperties = {
  padding: '12px 28px',
  fontSize: 'var(--text-base)' as unknown as number,
  fontWeight: 600,
  color: 'var(--color-text-secondary)',
  backgroundColor: 'var(--color-bg-elevated)',
  border: 'none',
  borderRadius: 'var(--radius-md)' as unknown as number,
  cursor: 'pointer',
};

const dayCardStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-elevated)',
  borderRadius: 'var(--radius-md)' as unknown as number,
  padding: 16,
  marginBottom: 12,
  border: '1px solid var(--color-border-subtle)',
};

const exerciseRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr) 56px 56px 30px',
  gap: 8,
  alignItems: 'center',
  padding: '6px 0',
  borderBottom: '1px solid var(--color-border-subtle)',
};

const backLinkStyle: CSSProperties = {
  display: 'inline-block',
  marginBottom: 16,
  fontSize: 'var(--text-base)' as unknown as number,
  color: 'var(--color-blue)',
  textDecoration: 'none',
  fontWeight: 600,
};

const rationaleStyle: CSSProperties = {
  backgroundColor: 'var(--color-blue-subtle)',
  borderRadius: 'var(--radius-md)' as unknown as number,
  padding: 16,
  marginBottom: 20,
  fontSize: 'var(--text-base)' as unknown as number,
  color: 'var(--color-text-primary)',
  lineHeight: 1.6,
  borderLeft: '4px solid var(--color-blue)',
};

const previewStatsStripStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  marginBottom: 16,
};

const previewStatsChipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 14,
  fontSize: 'var(--text-xs)' as unknown as number,
  fontWeight: 600,
  backgroundColor: 'var(--color-bg-elevated)',
  color: 'var(--color-text-secondary)',
};

// ─── Component ──────────────────────────────────────────

export default function GenerateProgramPage() {
  const { authed } = useStaffAuth();
  const router = useRouter();

  // Step
  const [step, setStep] = useState<Step>('input');

  // Input form
  const [goal, setGoal] = useState('');
  const [experience, setExperience] = useState<'beginner' | 'intermediate' | 'advanced'>(
    'intermediate',
  );
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [limitations, setLimitations] = useState('');
  const [gymId, setGymId] = useState('');

  // Data
  const [gyms, setGyms] = useState<Array<{ id: string; name: string }>>([]);
  const [machines, setMachines] = useState<MachineOption[]>([]);

  // Generated program (editable)
  const [program, setProgram] = useState<GeneratedProgram | null>(null);

  // Status
  const [manual, setManual] = useState(false);
  const [weeks, duration] = useState(4);
  const [original, restore] = useState<GeneratedProgram>();
  const [editing, target] = useState<{ id: string; version: string }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authed) return;
    async function init() {
      try {
        const res = await fetch('/api/auth/staff/me');
        if (!res.ok) throw Error('Staff session expired');
        const staff = await res.json();
        setGyms([{ id: staff.gym_id, name: staff.gym_name || 'My gym' }]);
        setGymId(staff.gym_id);
        const params = new URLSearchParams(window.location.search);
        const id = params.get('edit');
        if (id) {
          const { data: p, error: problem } = await supabase
            .from('programs')
            .select(
              'id,name,description,duration_weeks,goal,updated_at,program_days(day_number,name,program_exercises(exercise_name,machine_id,default_sets,default_reps,order_index))',
            )
            .eq('id', id)
            .eq('gym_id', staff.gym_id)
            .single();
          if (problem || !p) throw Error('Program unavailable');
          target({ id, version: p.updated_at });
          setGoal(p.goal || '');
          duration(p.duration_weeks);
          const days = p.program_days
            .sort((a, b) => a.day_number - b.day_number)
            .map((d) => ({
              day_number: d.day_number,
              name: d.name,
              exercises: d.program_exercises.sort((a, b) => a.order_index - b.order_index),
            }));
          setProgram({
            name: p.name,
            description: p.description || '',
            source: 'rules',
            overall_rationale: 'Changes apply to future assignments.',
            days,
          });
          setManual(true);
          setStep('preview');
        } else if (params.get('mode') === 'manual') blank();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gym unavailable');
      }
    }
    init();
  }, [authed]);

  // Fetch machines when gym changes
  useEffect(() => {
    if (!gymId) return;
    async function fetchMachines() {
      const { data } = await supabase
        .from('machines')
        .select('id, name, target_muscles, difficulty, equipment_type')
        .eq('gym_id', gymId)
        .eq('is_active', true)
        .order('name');
      setMachines((data as MachineOption[]) ?? []);
    }
    fetchMachines();
  }, [gymId]);

  // ── Step 1: Generate ──────────────────────────────────

  function blank() {
    setManual(true);
    restore(undefined);
    target(undefined);
    setError(null);
    setProgram({
      name: '',
      description: '',
      days: [{ day_number: 1, name: 'Day 1', exercises: [] }],
      source: 'rules',
      overall_rationale: 'Add exercises and choose equipment for each day.',
    });
    setStep('preview');
  }
  function revise(days: GeneratedProgramDay[]) {
    if (program)
      setProgram({ ...program, days: days.map((d, i) => ({ ...d, day_number: i + 1 })) });
  }
  function reviseDay(i: number, change: Partial<GeneratedProgramDay>) {
    if (program) revise(program.days.map((d, n) => (n === i ? { ...d, ...change } : d)));
  }
  function move<T>(list: T[], i: number, delta: number) {
    const copy = [...list];
    copy.splice(i + delta, 0, ...copy.splice(i, 1));
    return copy;
  }
  async function handleGenerate() {
    setManual(false);
    target(undefined);
    if (!goal.trim()) {
      setError('Please enter a goal');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const input: ProgramGenerationInput = {
        goal: goal.trim(),
        experience,
        daysPerWeek,
        limitations: limitations
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        availableMachines: machines,
      };
      // Try AI via edge function, fall back to rules-based generation
      const aiResult = await fetchGeneratedProgram({
        goal: input.goal,
        experience: input.experience,
        daysPerWeek: input.daysPerWeek,
        limitations: input.limitations,
        availableMachines: input.availableMachines.map((m) => ({
          id: m.id,
          name: m.name,
          target_muscles: m.target_muscles,
        })),
      });

      if (aiResult.ok && aiResult.data.days.length > 0) {
        setProgram({ ...aiResult.data, source: 'ai' as const });
        restore({ ...aiResult.data, source: 'ai' });
      } else {
        const result = await generateProgram(input);
        setProgram(result);
        restore(result);
      }
      setStep('preview');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate program');
    } finally {
      setLoading(false);
    }
  }

  // ── Step 2: Edit helpers ──────────────────────────────

  function updateExercise(
    dayIndex: number,
    exIndex: number,
    field: 'exercise_name' | 'default_sets' | 'default_reps',
    value: string | number,
  ) {
    if (!program) return;
    const updated = { ...program };
    const days = [...updated.days];
    const day = { ...days[dayIndex] };
    const exercises = [...day.exercises];
    exercises[exIndex] = { ...exercises[exIndex], [field]: value };
    day.exercises = exercises;
    days[dayIndex] = day;
    updated.days = days;
    setProgram(updated);
  }

  function removeExercise(dayIndex: number, exIndex: number) {
    if (!program) return;
    const updated = { ...program };
    const days = [...updated.days];
    const day = { ...days[dayIndex] };
    day.exercises = day.exercises.filter((_, i) => i !== exIndex);
    days[dayIndex] = day;
    updated.days = days;
    setProgram(updated);
  }

  // ── Step 3: Save to DB ────────────────────────────────

  async function handleSave() {
    if (!program || !gymId) return;
    if (
      !program.name.trim() ||
      !Number.isInteger(weeks) ||
      weeks < 1 ||
      weeks > 52 ||
      !program.days.length ||
      program.days.some(
        (d) =>
          !d.name.trim() ||
          !d.exercises.length ||
          d.exercises.some(
            (x) =>
              !x.exercise_name.trim() ||
              !Number.isInteger(x.default_sets) ||
              x.default_sets < 1 ||
              x.default_sets > 30 ||
              !Number.isInteger(x.default_reps) ||
              x.default_reps < 1 ||
              x.default_reps > 100,
          ),
      )
    ) {
      setError(
        'Name your program and each day. Include exercises with 1–30 sets and 1–100 reps. Choose 1–52 weeks.',
      );
      window.scrollTo(0, 0);
      return;
    }
    if (
      !window.confirm(
        'Save ' +
          program.name +
          ' · ' +
          program.days.length +
          ' days per week for ' +
          weeks +
          ' weeks? Current member plans stay unchanged.',
      )
    )
      return;
    setStep('saving');
    setError(null);
    try {
      const { data: id, error: err } = await supabase.rpc('save_canvas', {
        p_gym: gymId,
        p_doc: {
          name: program.name,
          description: program.description,
          goal,
          weeks,
          days: program.days,
        },
        p_id: editing?.id || null,
        p_version: editing?.version || null,
      });
      if (err || !id) throw Error(err?.message || 'Save unavailable');
      router.push('/programs/' + id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save program');
      setStep('preview');
    }
  }

  // ─── Render ─────────────────────────────────────────────

  return (
    <AnimatedPage>
      <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
        <Link href="/programs" style={backLinkStyle}>
          &larr; Back to Programs
        </Link>

        <PageHeader
          title="Program canvas"
          description="Build a program manually or review a suggested starting point."
        />

        {error && (
          <div
            style={{
              backgroundColor: 'var(--color-red-subtle)',
              color: 'var(--color-red-light)',
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)' as unknown as number,
              fontSize: 'var(--text-base)' as unknown as number,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {/* ── Step 1: Input Form ── */}
        {step === 'input' && (
          <div style={cardStyle} className="section-glow">
            <div style={fieldStyle}>
              <label style={labelStyle}>Goal</label>
              <input
                style={inputStyle}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g., Build muscle and strength for upper body"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div style={fieldStyle}>
                <label style={labelStyle}>Experience</label>
                <select
                  style={selectStyle}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value as typeof experience)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>Days per Week</label>
                <select
                  style={selectStyle}
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                >
                  {[2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>Gym</label>
                <select
                  style={selectStyle}
                  value={gymId}
                  onChange={(e) => setGymId(e.target.value)}
                >
                  {gyms.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Limitations (comma-separated, optional)</label>
              <input
                style={inputStyle}
                value={limitations}
                onChange={(e) => setLimitations(e.target.value)}
                placeholder="e.g., shoulder injury, no squats"
              />
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button style={btnSecondaryStyle} onClick={blank} disabled={loading || !gymId}>
                Start manually
              </button>
              <button style={btnPrimaryStyle} onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generating...' : 'Generate Program'}
              </button>
            </div>

            {machines.length > 0 && (
              <p
                style={{
                  fontSize: 'var(--text-sm)' as unknown as number,
                  color: 'var(--color-text-muted)',
                  marginTop: 12,
                  marginBottom: 0,
                }}
              >
                {machines.length} machines available in selected gym
              </p>
            )}
          </div>
        )}

        {/* ── Step 2: Preview & Edit ── */}
        {step === 'preview' && program && (
          <>
            {/* Preview stats strip */}
            {(() => {
              const totalEx = program.days.reduce((s, d) => s + d.exercises.length, 0);
              const avgSets =
                totalEx > 0
                  ? Math.round(
                      (program.days.reduce(
                        (s, d) => s + d.exercises.reduce((es, e) => es + e.default_sets, 0),
                        0,
                      ) /
                        totalEx) *
                        10,
                    ) / 10
                  : 0;
              return (
                <div style={previewStatsStripStyle}>
                  <span style={previewStatsChipStyle}>
                    {program.days.length} day{program.days.length !== 1 ? 's' : ''}
                  </span>
                  <span style={previewStatsChipStyle}>
                    {totalEx} exercise{totalEx !== 1 ? 's' : ''}
                  </span>
                  <span style={previewStatsChipStyle}>{avgSets} avg sets/exercise</span>
                  <span
                    style={{
                      ...previewStatsChipStyle,
                      backgroundColor:
                        program.source === 'ai'
                          ? 'var(--color-blue-subtle)'
                          : 'var(--color-bg-elevated)',
                      color:
                        program.source === 'ai'
                          ? 'var(--color-blue-light)'
                          : 'var(--color-text-secondary)',
                    }}
                  >
                    {manual ? 'Manual' : program.source === 'ai' ? 'AI-generated' : 'Rules-based'}
                  </span>
                </div>
              );
            })()}

            {/* Rationale */}
            <div style={rationaleStyle}>
              <strong>{program.source === 'ai' ? 'AI Rationale' : 'Program Rationale'}:</strong>{' '}
              {program.overall_rationale}
            </div>

            {original && (
              <button
                style={btnSecondaryStyle}
                onClick={() => {
                  if (window.confirm('Replace your edits with the initial suggestion?'))
                    setProgram(original);
                }}
              >
                Restore suggestion
              </button>
            )}
            <label style={labelStyle}>
              Duration in weeks
              <input
                style={inputStyle}
                type="number"
                min={1}
                max={52}
                value={weeks}
                onChange={(e) => duration(Number(e.target.value))}
              />
            </label>
            <div style={cardStyle}>
              <div style={fieldStyle}>
                <label style={labelStyle}>Program Name</label>
                <input
                  style={inputStyle}
                  value={program.name}
                  onChange={(e) => setProgram({ ...program, name: e.target.value })}
                />
              </div>
              <div style={fieldStyle}>
                <label style={labelStyle}>Description</label>
                <input
                  style={inputStyle}
                  value={program.description}
                  onChange={(e) => setProgram({ ...program, description: e.target.value })}
                />
              </div>
            </div>

            {/* Days */}
            {program.days.map((day, di) => (
              <div key={di} style={dayCardStyle}>
                <label style={labelStyle}>
                  Day {di + 1}
                  <input
                    style={inputStyle}
                    value={day.name}
                    onChange={(e) => reviseDay(di, { name: e.target.value })}
                  />
                </label>
                <div className="signature-shortcuts">
                  <button disabled={!di} onClick={() => revise(move(program.days, di, -1))}>
                    Earlier day
                  </button>
                  <button
                    disabled={di === program.days.length - 1}
                    onClick={() => revise(move(program.days, di, 1))}
                  >
                    Later day
                  </button>
                  <button
                    disabled={program.days.length <= 1}
                    onClick={() => {
                      if (window.confirm('Remove this day and its exercises?'))
                        revise(program.days.filter((_, i) => i !== di));
                    }}
                  >
                    Remove day
                  </button>
                </div>

                <div
                  style={{
                    ...exerciseRowStyle,
                    borderBottom: '2px solid var(--color-border-default)',
                    fontWeight: 600,
                    fontSize: 12,
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  <span>Exercise</span>
                  <span>Sets</span>
                  <span>Reps</span>
                  <span></span>
                </div>

                {day.exercises.map((ex, ei) => (
                  <div key={ei}>
                    <div style={exerciseRowStyle}>
                      <input
                        style={{ ...inputStyle, padding: '6px 10px', fontSize: 13 }}
                        value={ex.exercise_name}
                        onChange={(e) => updateExercise(di, ei, 'exercise_name', e.target.value)}
                      />
                      <input
                        style={{
                          ...inputStyle,
                          padding: '6px 10px',
                          fontSize: 13,
                          textAlign: 'center',
                        }}
                        type="number"
                        value={ex.default_sets}
                        onChange={(e) =>
                          updateExercise(di, ei, 'default_sets', Number(e.target.value))
                        }
                        min={1}
                        max={30}
                      />
                      <input
                        style={{
                          ...inputStyle,
                          padding: '6px 10px',
                          fontSize: 13,
                          textAlign: 'center',
                        }}
                        type="number"
                        value={ex.default_reps}
                        onChange={(e) =>
                          updateExercise(di, ei, 'default_reps', Number(e.target.value))
                        }
                        min={1}
                        max={100}
                      />
                      <button
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-red-light)',
                          cursor: 'pointer',
                          fontSize: 18,
                        }}
                        onClick={() => removeExercise(di, ei)}
                        title="Remove exercise"
                      >
                        &times;
                      </button>
                    </div>
                    <div className="signature-shortcuts">
                      <select
                        aria-label={'Equipment for exercise ' + (ei + 1)}
                        style={{ ...selectStyle, maxWidth: '100%' }}
                        value={ex.machine_id || ''}
                        onChange={(e) => {
                          const machine = machines.find((m) => m.id === e.target.value);
                          reviseDay(di, {
                            exercises: day.exercises.map((x, n) =>
                              ei === n
                                ? {
                                    ...x,
                                    machine_id: machine?.id || null,
                                    exercise_name: machine?.name || x.exercise_name,
                                  }
                                : x,
                            ),
                          });
                        }}
                      >
                        <option value="">No machine</option>
                        {machines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <button
                        disabled={!ei}
                        onClick={() => reviseDay(di, { exercises: move(day.exercises, ei, -1) })}
                      >
                        Up
                      </button>
                      <button
                        disabled={ei === day.exercises.length - 1}
                        onClick={() => reviseDay(di, { exercises: move(day.exercises, ei, 1) })}
                      >
                        Down
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  style={btnSecondaryStyle}
                  disabled={day.exercises.length >= 50}
                  onClick={() =>
                    reviseDay(di, {
                      exercises: [
                        ...day.exercises,
                        { exercise_name: '', machine_id: null, default_sets: 3, default_reps: 10 },
                      ],
                    })
                  }
                >
                  Add exercise
                </button>
                {day.exercises.length === 0 && (
                  <p
                    style={{
                      color: 'var(--color-text-muted)',
                      fontSize: 'var(--text-sm)' as unknown as number,
                      margin: '12px 0',
                    }}
                  >
                    Add at least one exercise or remove the day.
                  </p>
                )}
              </div>
            ))}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
              <button
                style={btnSecondaryStyle}
                disabled={program.days.length >= 7}
                onClick={() =>
                  revise([
                    ...program.days,
                    {
                      name: 'Day ' + (program.days.length + 1),
                      day_number: program.days.length + 1,
                      exercises: [],
                    },
                  ])
                }
              >
                Add day
              </button>
              <button style={btnPrimaryStyle} onClick={handleSave}>
                Save Program
              </button>
              <button style={btnSecondaryStyle} onClick={() => setStep('input')}>
                Start Over
              </button>
            </div>
          </>
        )}

        {/* ── Step 3: Saving ── */}
        {step === 'saving' && (
          <div style={{ ...cardStyle, textAlign: 'center', padding: 48 }}>
            <div className="spinner-enhanced" />
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 16 }}>Saving program...</p>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
