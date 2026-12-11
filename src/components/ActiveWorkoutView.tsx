import { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  Dumbbell,
  HelpCircle,
  Minus,
  Plus,
  SkipForward,
  Timer,
  Trash2,
} from 'lucide-react';
import { DIFFICULTY_META, EXERCISE_CATALOG } from '../data/exerciseCatalog';
import { ActiveWorkout, CatalogExercise } from '../types/gym';
import { GuidedPhaseTimer } from './CatalogView';
import { ExerciseInfoModal } from './RoutinesView';

interface ActiveWorkoutViewProps {
  activeWorkout: ActiveWorkout | null;
  restRemainingSeconds: number;
  restJustFinished: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onDismissRestNotice: () => void;
  onToggleSet: (exerciseIndex: number, setIndex: number) => void;
  onUpdateSetValues: (
    exerciseIndex: number,
    setIndex: number,
    weight: number,
    reps: number
  ) => void;
  onStartRest: (seconds: number) => void;
  onAdjustRest: (deltaSeconds: number) => void;
  onSkipRest: () => void;
  onFinishWorkout: () => void;
  onDiscardWorkout: () => void;
  onGoToRoutines: () => void;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ActiveWorkoutView({
  activeWorkout,
  restRemainingSeconds,
  restJustFinished,
  soundEnabled,
  vibrationEnabled,
  onDismissRestNotice,
  onToggleSet,
  onUpdateSetValues,
  onStartRest,
  onAdjustRest,
  onSkipRest,
  onFinishWorkout,
  onDiscardWorkout,
  onGoToRoutines,
}: ActiveWorkoutViewProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [infoExercise, setInfoExercise] = useState<CatalogExercise | null>(null);

  useEffect(() => {
    if (!activeWorkout) return;
    const updateElapsed = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - activeWorkout.startedAt) / 1000)));
    };
    updateElapsed();
    const id = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(id);
  }, [activeWorkout]);

  if (!activeWorkout) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#141820] p-10 text-center max-w-xl mx-auto my-8">
        <Dumbbell className="mx-auto h-10 w-10 text-[#C4F82A]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#F4F6F8]">
          Sin entrenamiento en curso
        </h1>
        <p className="mt-2 text-sm text-[#A0AAB8]">
          Elige una rutina en Mis Rutinas y pulsa Entrenar para registrar tus series, pesos reales y tiempos de descanso.
        </p>
        <button
          type="button"
          onClick={onGoToRoutines}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#C4F82A] px-6 py-3 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[44px]"
        >
          Ir a Mis Rutinas
        </button>
      </div>
    );
  }

  const difficulty = activeWorkout.difficulty ?? 'normal';
  const totalSets = activeWorkout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const doneSets = activeWorkout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const liveVolumeKg = activeWorkout.exercises.reduce((acc, ex) => {
    const mult = ex.unit === 'lb' ? 0.45359237 : 1;
    return (
      acc +
      ex.sets
        .filter((s) => s.completed)
        .reduce((sAcc, s) => sAcc + s.weight * mult * s.reps, 0)
    );
  }, 0);

  const restProgressPct =
    restRemainingSeconds > 0 && activeWorkout.restTotalSeconds > 0
      ? Math.min(100, Math.round((restRemainingSeconds / activeWorkout.restTotalSeconds) * 100))
      : 0;

  return (
    <div className="space-y-5">
      {/* Cabecera de sesión */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#141820] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#C4F82A]">
            Entrenamiento en curso · Nivel {DIFFICULTY_META[difficulty].label}
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-[#F4F6F8]">
            {activeWorkout.routineName}
          </h1>
          <p className="mt-1 text-sm text-[#A0AAB8] tabular-nums">
            Duración {formatClock(elapsedSeconds)}
            <span aria-hidden="true"> · </span>
            {doneSets}/{totalSets} series
            <span aria-hidden="true"> · </span>
            {Math.round(liveVolumeKg)} kg acumulados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!confirmDiscard ? (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1A1F29] px-4 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-colors min-h-[44px]"
            >
              <Trash2 className="h-4 w-4" />
              Descartar
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5">
              <span className="text-xs font-medium text-red-200">¿Cancelar sesión?</span>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#F4F6F8] hover:bg-white/10"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscardWorkout();
                }}
                className="rounded-lg bg-red-500 px-2.5 py-1.5 text-xs font-bold text-white"
              >
                Sí, descartar
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={doneSets === 0}
            onClick={onFinishWorkout}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all min-h-[44px] whitespace-nowrap"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            Finalizar y Guardar
          </button>
        </div>
      </div>

      {/* Aviso de descanso completado */}
      {restJustFinished && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C4F82A]/50 bg-[#C4F82A]/15 px-4 py-3">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 text-[#C4F82A] shrink-0" />
            <p className="text-sm font-semibold text-[#F4F6F8]">
              Descanso completado. ¡Toca la siguiente serie!
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissRestNotice}
            className="rounded-lg bg-[#C4F82A] px-3 py-1.5 text-xs font-bold text-[#0B0D10] min-h-[36px]"
          >
            Listo
          </button>
        </div>
      )}

      {/* Temporizador de descanso integrado */}
      <div
        className={`rounded-2xl border p-4 transition-colors ${
          restRemainingSeconds > 0
            ? 'border-[#FF7A2F] bg-[#1B1614]'
            : 'border-white/[0.08] bg-[#141820]'
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                restRemainingSeconds > 0
                  ? 'bg-[#FF7A2F] text-[#0B0D10]'
                  : 'bg-[#1D222B] text-[#A0AAB8]'
              }`}
            >
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#A0AAB8]">Temporizador de descanso</p>
              <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F6F8]">
                {restRemainingSeconds > 0 ? formatClock(restRemainingSeconds) : 'Listo'}
              </p>
            </div>
          </div>

          {restRemainingSeconds > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAdjustRest(-15)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.12] bg-[#1D222B] px-3.5 py-2 text-xs font-bold text-[#F4F6F8] hover:bg-[#272D37] min-h-[44px]"
              >
                <Minus className="h-3.5 w-3.5" />
                15s
              </button>
              <button
                type="button"
                onClick={() => onAdjustRest(15)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.12] bg-[#1D222B] px-3.5 py-2 text-xs font-bold text-[#F4F6F8] hover:bg-[#272D37] min-h-[44px]"
              >
                <Plus className="h-3.5 w-3.5" />
                15s
              </button>
              <button
                type="button"
                onClick={onSkipRest}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A2F] px-4 py-2 text-xs font-bold text-[#0B0D10] hover:bg-[#ff9152] min-h-[44px]"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Saltar
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {[60, 90, 120, 150].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onStartRest(sec)}
                  className="rounded-xl border border-white/[0.12] bg-[#1A1F29] px-3.5 py-2 text-xs font-bold text-[#F4F6F8] hover:border-[#C4F82A] hover:text-[#C4F82A] transition-colors min-h-[44px] tabular-nums"
                >
                  {sec}s
                </button>
              ))}
            </div>
          )}
        </div>

        {restRemainingSeconds > 0 && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full bg-[#FF7A2F] transition-all duration-300"
              style={{ width: `${restProgressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Lista de ejercicios y series */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {activeWorkout.exercises.map((exercise, exIdx) => {
          const completedCount = exercise.sets.filter((s) => s.completed).length;
          const catalogMatch = EXERCISE_CATALOG.find(
            (c) =>
              (exercise.catalogId && c.id === exercise.catalogId) ||
              c.name.toLowerCase() === exercise.name.toLowerCase()
          );

          return (
            <section
              key={exercise.exerciseId}
              className="rounded-2xl border border-white/[0.08] bg-[#141820] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  {catalogMatch ? (
                    <button
                      type="button"
                      onClick={() => setInfoExercise(catalogMatch)}
                      className="text-left font-display text-lg font-bold text-[#C4F82A] hover:underline"
                    >
                      {exercise.name}
                    </button>
                  ) : (
                    <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
                      {exercise.name}
                    </h2>
                  )}
                  <p className="mt-0.5 text-xs text-[#A0AAB8] tabular-nums">
                    Objetivo {exercise.targetReps}
                    <span aria-hidden="true"> · </span>
                    Descanso {exercise.restSeconds}s
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {catalogMatch && (
                    <button
                      type="button"
                      onClick={() => setInfoExercise(catalogMatch)}
                      aria-label={`¿Para qué sirve ${exercise.name}?`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1A1F29] text-[#C4F82A] hover:bg-[#232936]"
                    >
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  )}
                  <span className="text-xs font-bold text-[#C4F82A] tabular-nums">
                    {completedCount}/{exercise.sets.length}
                  </span>
                </div>
              </div>

              {catalogMatch &&
                (catalogMatch.mode === 'kegel_cycle' ||
                  catalogMatch.mode === 'breath_box') && (
                  <GuidedPhaseTimer
                    exercise={catalogMatch}
                    level={difficulty}
                    soundEnabled={soundEnabled}
                    vibrationEnabled={vibrationEnabled}
                  />
                )}

              <div className="space-y-2.5">
                <div className="grid grid-cols-[40px_1fr_1fr_48px] gap-2 px-1 text-xs font-semibold text-[#A0AAB8]">
                  <span>Serie</span>
                  <span>Peso ({exercise.unit})</span>
                  <span>Reps reales</span>
                  <span className="text-center">Ok</span>
                </div>

                {exercise.sets.map((set, setIdx) => (
                  <div
                    key={set.setNumber}
                    className={`grid grid-cols-[40px_1fr_1fr_48px] items-center gap-2 rounded-xl border p-1.5 transition-colors ${
                      set.completed
                        ? 'border-[#C4F82A]/40 bg-[#C4F82A]/[0.07]'
                        : 'border-white/[0.06] bg-[#0F1218]'
                    }`}
                  >
                    <span className="text-center font-mono text-sm font-bold text-[#A0AAB8] tabular-nums">
                      #{set.setNumber}
                    </span>

                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      aria-label={`Peso serie ${set.setNumber} de ${exercise.name}`}
                      value={set.weight}
                      onChange={(e) =>
                        onUpdateSetValues(
                          exIdx,
                          setIdx,
                          Math.max(0, parseFloat(e.target.value) || 0),
                          set.reps
                        )
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#161B23] px-2.5 py-2 text-center font-mono text-sm font-semibold text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none min-h-[42px]"
                    />

                    <input
                      type="number"
                      min={0}
                      aria-label={`Repeticiones serie ${set.setNumber} de ${exercise.name}`}
                      value={set.reps}
                      onChange={(e) =>
                        onUpdateSetValues(
                          exIdx,
                          setIdx,
                          set.weight,
                          Math.max(0, parseInt(e.target.value, 10) || 0)
                        )
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#161B23] px-2.5 py-2 text-center font-mono text-sm font-semibold text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none min-h-[42px]"
                    />

                    <button
                      type="button"
                      onClick={() => onToggleSet(exIdx, setIdx)}
                      aria-label={
                        set.completed
                          ? `Desmarcar serie ${set.setNumber}`
                          : `Completar serie ${set.setNumber}`
                      }
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all ${
                        set.completed
                          ? 'bg-[#C4F82A] text-[#0B0D10] shadow-sm'
                          : 'bg-[#1D222B] text-[#A0AAB8] hover:bg-[#272D37] hover:text-[#F4F6F8]'
                      }`}
                    >
                      <Check className="h-5 w-5 stroke-[2.5]" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {infoExercise && (
        <ExerciseInfoModal
          exercise={infoExercise}
          onClose={() => setInfoExercise(null)}
        />
      )}
    </div>
  );
}
