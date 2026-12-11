import { useState } from 'react';
import {
  Dumbbell,
  HelpCircle,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  EXERCISE_CATALOG,
  TRAINING_GOAL_META,
  getAdjustedReps,
  getAdjustedRest,
  getAdjustedSets,
} from '../data/exerciseCatalog';
import {
  CatalogExercise,
  DifficultyLevel,
  EquipmentType,
  Exercise,
  Routine,
  TrainingGoal,
  WeightUnit,
} from '../types/gym';
import { HowToStepByStepSection } from './ExerciseStepAnimatorSvg';
import { MuscleMapSvg } from './MuscleMapSvg';

interface RoutinesViewProps {
  routines: Routine[];
  defaultUnit: WeightUnit;
  hasActiveWorkout: boolean;
  onStartWorkout: (routine: Routine, difficulty: DifficultyLevel) => void;
  onSaveRoutine: (
    routineId: string | null,
    name: string,
    splitTag: string,
    difficulty: DifficultyLevel
  ) => void;
  onUpdateRoutineDifficulty: (routineId: string, difficulty: DifficultyLevel) => void;
  onDeleteRoutine: (routineId: string) => void;
  onSaveExercise: (
    routineId: string,
    exerciseId: string | null,
    data: Omit<Exercise, 'id'>
  ) => void;
  onDeleteExercise: (routineId: string, exerciseId: string) => void;
  onGeneratePlan: (
    goal: TrainingGoal,
    daysPerWeek: number,
    equipment: EquipmentType,
    difficulty: DifficultyLevel,
    replaceExisting: boolean
  ) => void;
}

export function RoutinesView({
  routines,
  defaultUnit,
  hasActiveWorkout,
  onStartWorkout,
  onSaveRoutine,
  onUpdateRoutineDifficulty,
  onDeleteRoutine,
  onSaveExercise,
  onDeleteExercise,
  onGeneratePlan,
}: RoutinesViewProps) {
  const [routineModal, setRoutineModal] = useState<{
    open: boolean;
    editing: Routine | null;
  }>({ open: false, editing: null });
  const [showPlanModal, setShowPlanModal] = useState(false);

  const [routineName, setRoutineName] = useState('');
  const [routineSplit, setRoutineSplit] = useState('');
  const [routineDifficulty, setRoutineDifficulty] = useState<DifficultyLevel>('normal');

  const [exerciseModal, setExerciseModal] = useState<{
    open: boolean;
    routineId: string | null;
    editing: Exercise | null;
  }>({ open: false, routineId: null, editing: null });

  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('4');
  const [exReps, setExReps] = useState('8-10');
  const [exWeight, setExWeight] = useState('60');
  const [exUnit, setExUnit] = useState<WeightUnit>(defaultUnit);
  const [exRest, setExRest] = useState('90');

  const [confirmDeleteRoutineId, setConfirmDeleteRoutineId] = useState<string | null>(null);
  const [infoExercise, setInfoExercise] = useState<CatalogExercise | null>(null);

  const findCatalogMatch = (ex: Exercise): CatalogExercise | undefined =>
    EXERCISE_CATALOG.find(
      (c) =>
        (ex.catalogId && c.id === ex.catalogId) ||
        c.name.toLowerCase() === ex.name.toLowerCase()
    );

  const openNewRoutine = () => {
    setRoutineName('');
    setRoutineSplit('');
    setRoutineDifficulty('normal');
    setRoutineModal({ open: true, editing: null });
  };

  const openEditRoutine = (routine: Routine) => {
    setRoutineName(routine.name);
    setRoutineSplit(routine.splitTag);
    setRoutineDifficulty(routine.difficulty ?? 'normal');
    setRoutineModal({ open: true, editing: routine });
  };

  const openNewExercise = (routineId: string) => {
    setExName('');
    setExSets('4');
    setExReps('8-10');
    setExWeight('40');
    setExUnit(defaultUnit);
    setExRest('90');
    setExerciseModal({ open: true, routineId, editing: null });
  };

  const openEditExercise = (routineId: string, ex: Exercise) => {
    setExName(ex.name);
    setExSets(String(ex.targetSets));
    setExReps(ex.targetReps);
    setExWeight(String(ex.targetWeight));
    setExUnit(ex.unit);
    setExRest(String(ex.restSeconds));
    setExerciseModal({ open: true, routineId, editing: ex });
  };

  const handleRoutineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineName.trim()) return;
    onSaveRoutine(
      routineModal.editing?.id ?? null,
      routineName.trim(),
      routineSplit.trim(),
      routineDifficulty
    );
    setRoutineModal({ open: false, editing: null });
  };

  const handleExerciseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseModal.routineId || !exName.trim()) return;
    onSaveExercise(exerciseModal.routineId, exerciseModal.editing?.id ?? null, {
      name: exName.trim(),
      targetSets: Math.max(1, Math.min(20, parseInt(exSets, 10) || 3)),
      targetReps: exReps.trim() || '10',
      targetWeight: Math.max(0, parseFloat(exWeight) || 0),
      unit: exUnit,
      restSeconds: Math.max(15, Math.min(600, parseInt(exRest, 10) || 90)),
      catalogId: exerciseModal.editing?.catalogId,
    });
    setExerciseModal({ open: false, routineId: null, editing: null });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F6F8]">
            Mis Rutinas
          </h1>
          <p className="mt-1 text-sm text-[#A0AAB8] max-w-2xl">
            Ajusta el nivel de dificultad (Fácil, Normal, Difícil) en cada rutina para adaptar automáticamente series, tiempos y descansos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowPlanModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C4F82A]/60 bg-[#1A2016] px-4 py-3 text-sm font-bold text-[#C4F82A] hover:bg-[#232C1D] active:scale-[0.98] transition-all whitespace-nowrap min-h-[44px]"
          >
            <Sparkles className="h-4 w-4" />
            Generar Plan Completo
          </button>

          <button
            type="button"
            onClick={openNewRoutine}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C4F82A] px-5 py-3 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] active:scale-[0.98] transition-all whitespace-nowrap min-h-[44px]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Nueva Rutina
          </button>
        </div>
      </div>

      {routines.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#141820] p-10 text-center">
          <Dumbbell className="mx-auto h-10 w-10 text-[#A0AAB8]" />
          <h2 className="mt-4 font-display text-lg font-semibold text-[#F4F6F8]">
            Todavía no tienes rutinas creadas
          </h2>
          <p className="mt-1 text-sm text-[#A0AAB8]">
            Crea tu primera rutina o agrega ejercicios desde el Catálogo.
          </p>
          <button
            type="button"
            onClick={openNewRoutine}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] transition-colors min-h-[44px]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Crear primera rutina
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {routines.map((routine) => {
            const level: DifficultyLevel = routine.difficulty ?? 'normal';
            const totalSets = routine.exercises.reduce(
              (acc, ex) => acc + getAdjustedSets(ex.targetSets, level),
              0
            );
            const isConfirmingDelete = confirmDeleteRoutineId === routine.id;

            return (
              <article
                key={routine.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141820] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#C4F82A]">
                        {routine.splitTag || 'Rutina personalizada'}
                      </p>
                      <h2 className="mt-0.5 font-display text-xl font-bold text-[#F4F6F8] truncate">
                        {routine.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#A0AAB8] tabular-nums">
                        {routine.exercises.length} ejercicios
                        <span aria-hidden="true"> · </span>
                        {totalSets} series totales
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditRoutine(routine)}
                        aria-label={`Editar rutina ${routine.name}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.06] hover:text-[#F4F6F8] transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteRoutineId(isConfirmingDelete ? null : routine.id)
                        }
                        aria-label={`Eliminar rutina ${routine.name}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-red-500/10 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Selector rápido de dificultad */}
                  <div className="mt-3">
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#0F1218] p-1">
                      {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onUpdateRoutineDifficulty(routine.id, opt)}
                          className={`rounded-lg py-1.5 text-xs font-bold transition-colors min-h-[36px] ${
                            level === opt
                              ? 'bg-[#C4F82A] text-[#0B0D10]'
                              : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                          }`}
                        >
                          {DIFFICULTY_META[opt].label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#A0AAB8]">
                      {DIFFICULTY_META[level].description}
                    </p>
                  </div>

                  {isConfirmingDelete && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs">
                      <span className="text-red-200">¿Eliminar esta rutina?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRoutineId(null)}
                          className="rounded-lg px-2.5 py-1.5 font-medium text-[#F4F6F8] hover:bg-white/10"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRoutine(routine.id);
                            setConfirmDeleteRoutineId(null);
                          }}
                          className="rounded-lg bg-red-500 px-2.5 py-1.5 font-semibold text-white hover:bg-red-600"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 divide-y divide-white/[0.06] border-t border-white/[0.06]">
                    {routine.exercises.length === 0 ? (
                      <p className="py-6 text-center text-sm text-[#A0AAB8]">
                        Sin ejercicios. Agrega uno abajo o desde el Catálogo.
                      </p>
                    ) : (
                      routine.exercises.map((ex) => {
                        const catalogMatch = findCatalogMatch(ex);
                        const adjSets = getAdjustedSets(ex.targetSets, level);
                        const adjRest = getAdjustedRest(ex.restSeconds, level);
                        const adjReps = catalogMatch
                          ? getAdjustedReps(catalogMatch, level)
                          : ex.targetReps;

                        return (
                          <div
                            key={ex.id}
                            className="flex items-center justify-between gap-2 py-3"
                          >
                            <div className="min-w-0">
                              {catalogMatch ? (
                                <button
                                  type="button"
                                  onClick={() => setInfoExercise(catalogMatch)}
                                  className="text-left text-sm font-semibold text-[#C4F82A] hover:underline truncate block max-w-full"
                                >
                                  {ex.name}
                                </button>
                              ) : (
                                <p className="text-sm font-semibold text-[#F4F6F8] truncate">
                                  {ex.name}
                                </p>
                              )}
                              <p className="mt-0.5 text-xs text-[#A0AAB8] tabular-nums">
                                {adjSets} × {adjReps}
                                <span aria-hidden="true"> · </span>
                                {ex.targetWeight} {ex.unit}
                                <span aria-hidden="true"> · </span>
                                {adjRest}s desc.
                              </p>
                            </div>

                            <div className="flex items-center shrink-0">
                              {catalogMatch && (
                                <button
                                  type="button"
                                  onClick={() => setInfoExercise(catalogMatch)}
                                  aria-label={`¿Para qué sirve ${ex.name}?`}
                                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[#C4F82A] hover:bg-white/[0.06] transition-colors"
                                >
                                  <HelpCircle className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditExercise(routine.id, ex)}
                                aria-label={`Editar ${ex.name}`}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A0AAB8] hover:bg-white/[0.06] hover:text-[#F4F6F8] transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteExercise(routine.id, ex.id)}
                                aria-label={`Eliminar ${ex.name}`}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A0AAB8] hover:bg-red-500/10 hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5 pt-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => openNewExercise(routine.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1A1F29] px-3 py-2.5 text-sm font-semibold text-[#F4F6F8] hover:bg-[#232936] transition-colors min-h-[44px] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" />
                    Ejercicio
                  </button>

                  <button
                    type="button"
                    disabled={routine.exercises.length === 0}
                    onClick={() => onStartWorkout(routine, level)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C4F82A] px-3 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all min-h-[44px] whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {hasActiveWorkout
                      ? 'Reemplazar'
                      : `Entrenar (${DIFFICULTY_META[level].label})`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Rutina */}
      {routineModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#181C24] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#F4F6F8]">
                {routineModal.editing ? 'Editar Rutina' : 'Nueva Rutina'}
              </h2>
              <button
                type="button"
                onClick={() => setRoutineModal({ open: false, editing: null })}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.08] hover:text-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRoutineSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                  Nombre de la rutina
                </label>
                <input
                  type="text"
                  required
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  placeholder="Ej. Pecho y Tríceps"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] placeholder-[#6B7280] focus:border-[#C4F82A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                  Día o grupo muscular
                </label>
                <input
                  type="text"
                  value={routineSplit}
                  onChange={(e) => setRoutineSplit(e.target.value)}
                  placeholder="Ej. Día 1 · Empuje"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] placeholder-[#6B7280] focus:border-[#C4F82A] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                  Nivel de dificultad predeterminado
                </span>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0F1218] p-1 border border-white/[0.08]">
                  {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setRoutineDifficulty(opt)}
                      className={`rounded-lg py-2 text-xs font-bold transition-colors min-h-[38px] ${
                        routineDifficulty === opt
                          ? 'bg-[#C4F82A] text-[#0B0D10]'
                          : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                      }`}
                    >
                      {DIFFICULTY_META[opt].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRoutineModal({ open: false, editing: null })}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#A0AAB8] hover:text-[#F4F6F8] min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[44px]"
                >
                  Guardar Rutina
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ejercicio */}
      {exerciseModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#181C24] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#F4F6F8]">
                {exerciseModal.editing ? 'Editar Ejercicio' : 'Agregar Ejercicio'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setExerciseModal({ open: false, routineId: null, editing: null })
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.08] hover:text-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleExerciseSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                  Nombre del ejercicio
                </label>
                <input
                  type="text"
                  required
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  placeholder="Ej. Press de Banca Plano"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] placeholder-[#6B7280] focus:border-[#C4F82A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                    Series
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={exSets}
                    onChange={(e) => setExSets(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                    Repeticiones objetivo
                  </label>
                  <input
                    type="text"
                    required
                    value={exReps}
                    onChange={(e) => setExReps(e.target.value)}
                    placeholder="8-10"
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                    Peso inicial
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    required
                    value={exWeight}
                    onChange={(e) => setExWeight(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                    Descanso (segundos)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={600}
                    step={5}
                    required
                    value={exRest}
                    onChange={(e) => setExRest(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] tabular-nums focus:border-[#C4F82A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                  Unidad de peso
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0F1218] p-1 border border-white/[0.08]">
                  {(['kg', 'lb'] as WeightUnit[]).map((unitOption) => (
                    <button
                      key={unitOption}
                      type="button"
                      onClick={() => setExUnit(unitOption)}
                      className={`rounded-lg py-2 text-xs font-bold uppercase transition-colors min-h-[40px] ${
                        exUnit === unitOption
                          ? 'bg-[#C4F82A] text-[#0B0D10]'
                          : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                      }`}
                    >
                      {unitOption}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setExerciseModal({ open: false, routineId: null, editing: null })
                  }
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#A0AAB8] hover:text-[#F4F6F8] min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[44px]"
                >
                  Guardar Ejercicio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal ¿Para qué sirve? + Cómo hacerlo + Mapa Muscular */}
      {infoExercise && (
        <ExerciseInfoModal
          exercise={infoExercise}
          onClose={() => setInfoExercise(null)}
        />
      )}

      {/* Modal Generador de Plan Completo */}
      {showPlanModal && (
        <PlanGeneratorModal
          hasExistingRoutines={routines.length > 0}
          onClose={() => setShowPlanModal(false)}
          onConfirm={(goal, days, equipment, difficulty, replaceExisting) => {
            onGeneratePlan(goal, days, equipment, difficulty, replaceExisting);
            setShowPlanModal(false);
          }}
        />
      )}
    </div>
  );
}

export function ExerciseInfoModal({
  exercise,
  onClose,
}: {
  exercise: CatalogExercise;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#181C24] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#C4F82A]">
              Guía de técnica y anatomía
            </p>
            <h2 className="font-display text-xl font-bold text-[#F4F6F8]">
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <HowToStepByStepSection exercise={exercise} />

        <div className="border-t border-white/[0.08] pt-4">
          <MuscleMapSvg
            primaryMuscles={exercise.primaryMuscles}
            secondaryMuscles={exercise.secondaryMuscles}
          />
        </div>

        <div className="space-y-3 text-xs leading-relaxed border-t border-white/[0.08] pt-4">
          <h3 className="font-display text-sm font-bold text-[#F4F6F8]">
            ¿Para qué sirve este ejercicio?
          </h3>
          <div>
            <p className="font-bold text-[#C4F82A]">Beneficios principales</p>
            <p className="mt-0.5 text-[#E5E7EB]">{exercise.benefits}</p>
          </div>
          <div>
            <p className="font-bold text-[#C4F82A]">Músculos o zonas que activa</p>
            <p className="mt-0.5 text-[#E5E7EB]">{exercise.activatedZonesSummary}</p>
          </div>
          <div>
            <p className="font-bold text-[#C4F82A]">Consejos clave de técnica</p>
            <p className="mt-0.5 text-[#E5E7EB]">{exercise.techniqueTips}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-[#C4F82A] py-3 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[44px]"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

function PlanGeneratorModal({
  hasExistingRoutines,
  onClose,
  onConfirm,
}: {
  hasExistingRoutines: boolean;
  onClose: () => void;
  onConfirm: (
    goal: TrainingGoal,
    daysPerWeek: number,
    equipment: EquipmentType,
    difficulty: DifficultyLevel,
    replaceExisting: boolean
  ) => void;
}) {
  const [goal, setGoal] = useState<TrainingGoal>('hipertrofia');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(3);
  const [equipment, setEquipment] = useState<EquipmentType>('gimnasio');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('normal');
  const [replaceExisting, setReplaceExisting] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#181C24] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#C4F82A]">
              Generador automático de semana
            </p>
            <h2 className="font-display text-xl font-bold text-[#F4F6F8]">
              Generar Plan Completo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#C4F82A]">
            1. Objetivo principal
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(Object.keys(TRAINING_GOAL_META) as TrainingGoal[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setGoal(key)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  goal === key
                    ? 'border-[#C4F82A] bg-[#C4F82A]/[0.08]'
                    : 'border-white/[0.08] bg-[#11151C] hover:border-white/20'
                }`}
              >
                <p
                  className={`text-sm font-bold ${
                    goal === key ? 'text-[#C4F82A]' : 'text-[#F4F6F8]'
                  }`}
                >
                  {TRAINING_GOAL_META[key].label}
                </p>
                <p className="mt-0.5 text-xs text-[#A0AAB8]">
                  {TRAINING_GOAL_META[key].subtitle}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#C4F82A]">
            2. Días por semana
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { days: 2, desc: 'Full Body' },
              { days: 3, desc: 'E-T-P' },
              { days: 4, desc: 'Torso / Pierna' },
              { days: 5, desc: '5 días completo' },
            ].map((item) => (
              <button
                key={item.days}
                type="button"
                onClick={() => setDaysPerWeek(item.days)}
                className={`rounded-xl border p-2.5 text-center transition-colors ${
                  daysPerWeek === item.days
                    ? 'border-[#C4F82A] bg-[#C4F82A] text-[#0B0D10]'
                    : 'border-white/[0.08] bg-[#11151C] text-[#F4F6F8] hover:border-white/20'
                }`}
              >
                <p className="text-sm font-bold">{item.days} días</p>
                <p
                  className={`text-[11px] ${
                    daysPerWeek === item.days ? 'text-[#0B0D10]/80' : 'text-[#A0AAB8]'
                  }`}
                >
                  {item.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#C4F82A]">
            3. Equipamiento disponible
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(Object.keys(EQUIPMENT_META) as EquipmentType[]).map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => setEquipment(eq)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors min-h-[42px] ${
                  equipment === eq
                    ? 'border-[#C4F82A] bg-[#C4F82A] text-[#0B0D10]'
                    : 'border-white/[0.08] bg-[#11151C] text-[#F4F6F8] hover:border-white/20'
                }`}
              >
                {EQUIPMENT_META[eq].label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#C4F82A]">
            4. Nivel de dificultad
          </span>
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-[#0F1218] p-1">
            {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`rounded-lg py-2 text-xs font-bold transition-colors min-h-[38px] ${
                  difficulty === lvl
                    ? 'bg-[#C4F82A] text-[#0B0D10]'
                    : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                }`}
              >
                {DIFFICULTY_META[lvl].label}
              </button>
            ))}
          </div>
        </div>

        {hasExistingRoutines && (
          <label className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#11151C] px-3.5 py-2.5 text-xs text-[#F4F6F8] cursor-pointer">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="h-4 w-4 accent-[#C4F82A]"
            />
            Reemplazar mis rutinas actuales por este plan nuevo
          </label>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#A0AAB8] hover:text-[#F4F6F8] min-h-[44px]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm(goal, daysPerWeek, equipment, difficulty, replaceExisting)
            }
            className="rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[44px]"
          >
            Crear Plan ({daysPerWeek} días)
          </button>
        </div>
      </div>
    </div>
  );
}
