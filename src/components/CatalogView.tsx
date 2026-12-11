import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Play, Plus, Square, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  DIFFICULTY_META,
  EXERCISE_CATALOG,
  getAdjustedReps,
  getAdjustedRest,
  getAdjustedSets,
} from '../data/exerciseCatalog';
import {
  CatalogExercise,
  DifficultyLevel,
  ExerciseCategory,
  Routine,
} from '../types/gym';
import { playRestAlert } from '../utils/soundAndHaptics';
import { HowToStepByStepSection } from './ExerciseStepAnimatorSvg';
import { MuscleMapSvg } from './MuscleMapSvg';

interface CatalogViewProps {
  routines: Routine[];
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onAddExerciseToRoutine: (
    routineId: string,
    exercise: CatalogExercise,
    level: DifficultyLevel
  ) => void;
}

export function CatalogView({
  routines,
  soundEnabled,
  vibrationEnabled,
  onAddExerciseToRoutine,
}: CatalogViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<ExerciseCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [activeLevel, setActiveLevel] = useState<DifficultyLevel>('normal');
  const [selectedId, setSelectedId] = useState<string>(EXERCISE_CATALOG[0].id);
  const [infoExpanded, setInfoExpanded] = useState(true);
  const [modalExercise, setModalExercise] = useState<CatalogExercise | null>(null);
  const [targetRoutineId, setTargetRoutineId] = useState<string>(routines[0]?.id ?? '');
  const [modalLevel, setModalLevel] = useState<DifficultyLevel>('normal');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const filteredExercises = useMemo(() => {
    return EXERCISE_CATALOG.filter((ex) => {
      const matchCat = categoryFilter === 'all' || ex.category === categoryFilter;
      const matchDiff =
        difficultyFilter === 'all' || ex.defaultDifficulty === difficultyFilter;
      return matchCat && matchDiff;
    });
  }, [categoryFilter, difficultyFilter]);

  const activeExercise =
    filteredExercises.find((ex) => ex.id === selectedId) ?? filteredExercises[0] ?? null;

  const openAddModal = (ex: CatalogExercise) => {
    setTargetRoutineId(routines[0]?.id ?? '');
    setModalLevel(activeLevel);
    setModalExercise(ex);
  };

  const confirmAdd = () => {
    if (!modalExercise || !targetRoutineId) return;
    onAddExerciseToRoutine(targetRoutineId, modalExercise, modalLevel);
    const routineName =
      routines.find((r) => r.id === targetRoutineId)?.name ?? 'tu rutina';
    setAddedBanner(
      `${modalExercise.name} agregado a "${routineName}" (${DIFFICULTY_META[modalLevel].label}).`
    );
    setModalExercise(null);
    window.setTimeout(() => setAddedBanner(null), 3200);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F6F8]">
          Catálogo de Ejercicios y Mapa Muscular
        </h1>
        <p className="mt-1 text-sm text-[#A0AAB8]">
          Explora ejercicios de fuerza, postura cervical/dorsal, suelo pélvico (Kegel) y movilidad según tu nivel de dificultad.
        </p>
      </div>

      {addedBanner && (
        <div className="rounded-xl border border-[#C4F82A]/40 bg-[#C4F82A]/15 px-4 py-3 text-sm font-semibold text-[#F4F6F8]">
          {addedBanner}
        </div>
      )}

      {/* Filtros de categoría y nivel */}
      <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#141820] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-[#C4F82A] text-[#0B0D10]'
                  : 'border border-white/[0.08] bg-[#1A1F29] text-[#A0AAB8] hover:text-[#F4F6F8]'
              }`}
            >
              Todas las categorías
            </button>
            {(Object.keys(CATEGORY_LABELS) as ExerciseCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#C4F82A] text-[#0B0D10]'
                    : 'border border-white/[0.08] bg-[#1A1F29] text-[#A0AAB8] hover:text-[#F4F6F8]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {/* Filtro por dificultad */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#A0AAB8]">Filtrar nivel:</span>
            {(['all', 'facil', 'normal', 'dificil'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setDifficultyFilter(lvl);
                  if (lvl !== 'all') setActiveLevel(lvl);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                  difficultyFilter === lvl
                    ? 'bg-[#FF7A2F] text-[#0B0D10]'
                    : 'border border-white/[0.08] bg-[#1A1F29] text-[#A0AAB8] hover:text-[#F4F6F8]'
                }`}
              >
                {lvl === 'all' ? 'Todos' : DIFFICULTY_META[lvl].label}
              </button>
            ))}
          </div>
        </div>

        {/* Selector de intensidad sugerida */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <div>
            <p className="text-xs font-semibold text-[#F4F6F8]">
              Ajustar sugerencias al nivel:
            </p>
            <p className="text-xs text-[#A0AAB8]">
              {DIFFICULTY_META[activeLevel].description}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1218] p-1">
            {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setActiveLevel(lvl)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors min-h-[38px] whitespace-nowrap ${
                  activeLevel === lvl
                    ? 'bg-[#C4F82A] text-[#0B0D10]'
                    : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                }`}
              >
                {DIFFICULTY_META[lvl].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Layout 2 columnas: Lista de catálogo + Ficha con Mapa Muscular & "¿Para qué sirve?" */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_440px]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 content-start">
          {filteredExercises.map((ex) => {
            const isSelected = activeExercise?.id === ex.id;
            const sets = getAdjustedSets(ex.baseSets, activeLevel);
            const reps = getAdjustedReps(ex, activeLevel);
            const rest = getAdjustedRest(ex.baseRestSeconds, activeLevel);

            return (
              <div
                key={ex.id}
                onClick={() => setSelectedId(ex.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(ex.id);
                  }
                }}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#C4F82A] bg-[#181E27]'
                    : 'border-white/[0.08] bg-[#141820] hover:border-white/20'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#C4F82A]">
                    {CATEGORY_LABELS[ex.category]}
                    <span aria-hidden="true"> · </span>
                    {DIFFICULTY_META[ex.defaultDifficulty].label}
                  </p>
                  <h2 className="mt-1 font-display text-base font-bold text-[#F4F6F8]">
                    {ex.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#A0AAB8] tabular-nums">
                    {sets} series
                    <span aria-hidden="true"> · </span>
                    {reps}
                    <span aria-hidden="true"> · </span>
                    {rest}s desc.
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                  <span className="text-xs text-[#A0AAB8]">
                    {isSelected ? 'Visualizando ficha' : 'Ver mapa y guía'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddModal(ex);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1F2633] px-3 py-1.5 text-xs font-bold text-[#C4F82A] hover:bg-[#283142] min-h-[36px]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Panel lateral de detalle con Mapa Muscular + Temporizador Kegel/Respiración + ¿Para qué sirve? */}
        {activeExercise && (
          <aside className="rounded-2xl border border-white/[0.08] bg-[#141820] p-5 space-y-4 h-fit lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#C4F82A]">
                  {CATEGORY_LABELS[activeExercise.category]}
                  <span aria-hidden="true"> · </span>
                  Nivel {DIFFICULTY_META[activeLevel].label}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#F4F6F8]">
                  {activeExercise.name}
                </h2>
                <p className="mt-1 text-xs text-[#A0AAB8] tabular-nums">
                  {getAdjustedSets(activeExercise.baseSets, activeLevel)} series
                  <span aria-hidden="true"> · </span>
                  {getAdjustedReps(activeExercise, activeLevel)}
                  <span aria-hidden="true"> · </span>
                  {getAdjustedRest(activeExercise.baseRestSeconds, activeLevel)}s descanso
                </p>
              </div>

              <button
                type="button"
                onClick={() => openAddModal(activeExercise)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C4F82A] px-3.5 py-2 text-xs font-bold text-[#0B0D10] hover:bg-[#d2ff4d] shrink-0 min-h-[40px]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                A rutina
              </button>
            </div>

            <HowToStepByStepSection exercise={activeExercise} />

            <div className="border-t border-white/[0.06] pt-4">
              <MuscleMapSvg
                primaryMuscles={activeExercise.primaryMuscles}
                secondaryMuscles={activeExercise.secondaryMuscles}
              />
            </div>

            {(activeExercise.mode === 'kegel_cycle' ||
              activeExercise.mode === 'breath_box') && (
              <GuidedPhaseTimer
                exercise={activeExercise}
                level={activeLevel}
                soundEnabled={soundEnabled}
                vibrationEnabled={vibrationEnabled}
              />
            )}

            {/* Sección desplegable ¿Para qué sirve este ejercicio? */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#191F29]">
              <button
                type="button"
                onClick={() => setInfoExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#F4F6F8]">
                  <HelpCircle className="h-4 w-4 text-[#C4F82A]" />
                  ¿Para qué sirve este ejercicio?
                </span>
                {infoExpanded ? (
                  <ChevronUp className="h-4 w-4 text-[#A0AAB8]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#A0AAB8]" />
                )}
              </button>

              {infoExpanded && (
                <div className="border-t border-white/[0.06] px-4 pb-4 pt-3 space-y-3 text-xs leading-relaxed">
                  <div>
                    <p className="font-bold text-[#C4F82A]">Beneficios principales</p>
                    <p className="mt-0.5 text-[#E5E7EB]">{activeExercise.benefits}</p>
                  </div>
                  <div>
                    <p className="font-bold text-[#C4F82A]">Músculos o zonas que activa</p>
                    <p className="mt-0.5 text-[#E5E7EB]">
                      {activeExercise.activatedZonesSummary}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-[#C4F82A]">Consejos clave de técnica</p>
                    <p className="mt-0.5 text-[#E5E7EB]">
                      {activeExercise.techniqueTips}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Modal para agregar ejercicio a una rutina con nivel */}
      {modalExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#181C24] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
                Agregar {modalExercise.name}
              </h2>
              <button
                type="button"
                onClick={() => setModalExercise(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A0AAB8] hover:bg-white/[0.08]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#A0AAB8] mb-2">
                Nivel de dificultad aplicado
              </span>
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-[#0F1218] p-1">
                {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setModalLevel(lvl)}
                    className={`rounded-lg py-2 text-xs font-bold transition-colors min-h-[38px] ${
                      modalLevel === lvl
                        ? 'bg-[#C4F82A] text-[#0B0D10]'
                        : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                    }`}
                  >
                    {DIFFICULTY_META[lvl].label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#C4F82A] tabular-nums">
                Sugerencia: {getAdjustedSets(modalExercise.baseSets, modalLevel)} series
                {' · '}
                {getAdjustedReps(modalExercise, modalLevel)}
                {' · '}
                {getAdjustedRest(modalExercise.baseRestSeconds, modalLevel)}s descanso
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
                Selecciona la rutina destino
              </label>
              {routines.length === 0 ? (
                <p className="text-xs text-red-400">
                  Crea una rutina primero en la pestaña Rutinas.
                </p>
              ) : (
                <select
                  value={targetRoutineId}
                  onChange={(e) => setTargetRoutineId(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 text-sm text-[#F4F6F8] focus:border-[#C4F82A] focus:outline-none"
                >
                  {routines.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalExercise(null)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#A0AAB8] hover:text-[#F4F6F8] min-h-[44px]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!targetRoutineId}
                onClick={confirmAdd}
                className="rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] disabled:opacity-40 min-h-[44px]"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function GuidedPhaseTimer({
  exercise,
  level,
  soundEnabled,
  vibrationEnabled,
}: {
  exercise: CatalogExercise;
  level: DifficultyLevel;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}) {
  const baseContract = exercise.contractSeconds ?? 4;
  const baseRelax = exercise.relaxSeconds ?? 4;
  const contractSecs =
    level === 'facil'
      ? Math.max(2, baseContract - 1)
      : level === 'dificil'
        ? baseContract + 2
        : baseContract;
  const relaxSecs =
    level === 'facil'
      ? baseRelax + 2
      : level === 'dificil'
        ? Math.max(2, baseRelax - 1)
        : baseRelax;

  const [running, setRunning] = useState(false);
  const [isContract, setIsContract] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(contractSecs);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    setRunning(false);
    setIsContract(true);
    setSecondsLeft(contractSecs);
    setCycles(0);
  }, [exercise.id, contractSecs]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        playRestAlert(soundEnabled, vibrationEnabled);
        setIsContract((wasContract) => {
          if (wasContract) {
            setSecondsLeft(relaxSecs);
            return false;
          }
          setCycles((c) => c + 1);
          setSecondsLeft(contractSecs);
          return true;
        });
        return 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, contractSecs, relaxSecs, soundEnabled, vibrationEnabled]);

  const totalPhase = isContract ? contractSecs : relaxSecs;
  const pct = Math.round((secondsLeft / Math.max(1, totalPhase)) * 100);
  const phaseTitle =
    exercise.mode === 'kegel_cycle'
      ? isContract
        ? 'Contrae suelo pélvico'
        : 'Relaja por completo'
      : isContract
        ? 'Inhala profundo'
        : 'Exhala lento';

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        running
          ? isContract
            ? 'border-[#C4F82A] bg-[#C4F82A]/[0.08]'
            : 'border-[#FF7A2F] bg-[#FF7A2F]/[0.08]'
          : 'border-white/[0.08] bg-[#191F29]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p
            className={`text-xs font-bold ${
              isContract ? 'text-[#C4F82A]' : 'text-[#FF7A2F]'
            }`}
          >
            {running
              ? phaseTitle
              : `Temporizador guiado (${contractSecs}s / ${relaxSecs}s)`}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-[#F4F6F8] tabular-nums">
            {secondsLeft}s
            <span className="ml-2 text-xs font-sans font-normal text-[#A0AAB8]">
              · {cycles} ciclos completados
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (running) {
              setRunning(false);
            } else {
              setIsContract(true);
              setSecondsLeft(contractSecs);
              setRunning(true);
            }
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#0B0D10] min-h-[40px] ${
            running ? 'bg-[#FF7A2F]' : 'bg-[#C4F82A]'
          }`}
        >
          {running ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              Detener
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Iniciar
            </>
          )}
        </button>
      </div>

      {running && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className={`h-full transition-all duration-300 ${
              isContract ? 'bg-[#C4F82A]' : 'bg-[#FF7A2F]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
