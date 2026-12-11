import { useEffect, useRef, useState } from 'react';
import { Code2, Dumbbell, History, PlayCircle, Settings } from 'lucide-react';
import { ActiveWorkoutView } from './components/ActiveWorkoutView';
import { AndroidCodeExplorer } from './components/AndroidCodeExplorer';
import { HistoryProgressView } from './components/HistoryProgressView';
import { RoutinesView } from './components/RoutinesView';
import { SettingsView } from './components/SettingsView';
import {
  DEFAULT_HISTORY,
  DEFAULT_ROUTINES,
  DEFAULT_SETTINGS,
} from './data/defaultRoutines';
import {
  ActiveWorkout,
  AppTab,
  Exercise,
  Routine,
  UserSettings,
  WorkoutSession,
} from './types/gym';
import { playRestAlert } from './utils/soundAndHaptics';

const STORAGE_KEYS = {
  ROUTINES: 'gymtrack_routines_v1',
  HISTORY: 'gymtrack_history_v1',
  ACTIVE: 'gymtrack_active_workout_v1',
  SETTINGS: 'gymtrack_settings_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [routines, setRoutines] = useState<Routine[]>(() =>
    readStorage<Routine[]>(STORAGE_KEYS.ROUTINES, DEFAULT_ROUTINES)
  );
  const [history, setHistory] = useState<WorkoutSession[]>(() =>
    readStorage<WorkoutSession[]>(STORAGE_KEYS.HISTORY, DEFAULT_HISTORY)
  );
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(() =>
    readStorage<ActiveWorkout | null>(STORAGE_KEYS.ACTIVE, null)
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  );

  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    activeWorkout ? 'active' : 'routines'
  );
  const [restRemainingSeconds, setRestRemainingSeconds] = useState(0);
  const [restJustFinished, setRestJustFinished] = useState(false);

  const alertedEndTimestampRef = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (activeWorkout) {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(activeWorkout));
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.ACTIVE);
    }
  }, [activeWorkout]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Temporizador de descanso persistente basado en timestamp
  useEffect(() => {
    if (!activeWorkout?.restEndTime) {
      setRestRemainingSeconds(0);
      return;
    }

    const endTime = activeWorkout.restEndTime;

    const tick = () => {
      const remaining = Math.ceil((endTime - Date.now()) / 1000);
      if (remaining <= 0) {
        setRestRemainingSeconds(0);
        if (alertedEndTimestampRef.current !== endTime) {
          alertedEndTimestampRef.current = endTime;
          playRestAlert(settings.soundAlertEnabled, settings.vibrationAlertEnabled);
          setRestJustFinished(true);
        }
        setActiveWorkout((prev) =>
          prev && prev.restEndTime === endTime ? { ...prev, restEndTime: null } : prev
        );
      } else {
        setRestRemainingSeconds(remaining);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [
    activeWorkout?.restEndTime,
    settings.soundAlertEnabled,
    settings.vibrationAlertEnabled,
  ]);

  // --- Handlers de Rutinas y Ejercicios ---

  const handleSaveRoutine = (routineId: string | null, name: string, splitTag: string) => {
    if (routineId) {
      setRoutines((prev) =>
        prev.map((r) => (r.id === routineId ? { ...r, name, splitTag } : r))
      );
    } else {
      const created: Routine = {
        id: `routine-${Date.now()}`,
        name,
        splitTag,
        exercises: [],
        createdAt: Date.now(),
      };
      setRoutines((prev) => [...prev, created]);
    }
  };

  const handleDeleteRoutine = (routineId: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== routineId));
  };

  const handleSaveExercise = (
    routineId: string,
    exerciseId: string | null,
    data: Omit<Exercise, 'id'>
  ) => {
    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id !== routineId) return routine;
        if (exerciseId) {
          return {
            ...routine,
            exercises: routine.exercises.map((ex) =>
              ex.id === exerciseId ? { ...data, id: exerciseId } : ex
            ),
          };
        }
        const newExercise: Exercise = {
          ...data,
          id: `ex-${Date.now()}`,
        };
        return {
          ...routine,
          exercises: [...routine.exercises, newExercise],
        };
      })
    );
  };

  const handleDeleteExercise = (routineId: string, exerciseId: string) => {
    setRoutines((prev) =>
      prev.map((routine) =>
        routine.id === routineId
          ? {
              ...routine,
              exercises: routine.exercises.filter((ex) => ex.id !== exerciseId),
            }
          : routine
      )
    );
  };

  // --- Handlers de Entrenamiento Activo ---

  const handleStartWorkout = (routine: Routine) => {
    const workout: ActiveWorkout = {
      routineId: routine.id,
      routineName: routine.name,
      startedAt: Date.now(),
      restEndTime: null,
      restTotalSeconds: settings.defaultRestSeconds,
      exercises: routine.exercises.map((ex) => {
        const parsedReps = parseInt(ex.targetReps.split('-')[0], 10) || 10;
        return {
          exerciseId: ex.id,
          name: ex.name,
          targetReps: ex.targetReps,
          unit: ex.unit,
          restSeconds: ex.restSeconds,
          sets: Array.from({ length: ex.targetSets }, (_, idx) => ({
            setNumber: idx + 1,
            weight: ex.targetWeight,
            reps: parsedReps,
            completed: false,
          })),
        };
      }),
    };
    setRestJustFinished(false);
    setActiveWorkout(workout);
    setActiveTab('active');
  };

  const handleToggleSet = (exerciseIndex: number, setIndex: number) => {
    setRestJustFinished(false);
    setActiveWorkout((prev) => {
      if (!prev) return null;
      let becameCompleted = false;
      let restSec = settings.defaultRestSeconds;

      const exercises = prev.exercises.map((ex, eIdx) => {
        if (eIdx !== exerciseIndex) return ex;
        restSec = ex.restSeconds;
        return {
          ...ex,
          sets: ex.sets.map((s, sIdx) => {
            if (sIdx !== setIndex) return s;
            becameCompleted = !s.completed;
            return { ...s, completed: !s.completed };
          }),
        };
      });

      return {
        ...prev,
        exercises,
        restEndTime: becameCompleted ? Date.now() + restSec * 1000 : prev.restEndTime,
        restTotalSeconds: becameCompleted ? restSec : prev.restTotalSeconds,
      };
    });
  };

  const handleUpdateSetValues = (
    exerciseIndex: number,
    setIndex: number,
    weight: number,
    reps: number
  ) => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: prev.exercises.map((ex, eIdx) =>
          eIdx !== exerciseIndex
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s, sIdx) =>
                  sIdx !== setIndex ? s : { ...s, weight, reps }
                ),
              }
        ),
      };
    });
  };

  const handleStartRest = (seconds: number) => {
    setRestJustFinished(false);
    setActiveWorkout((prev) =>
      prev
        ? {
            ...prev,
            restEndTime: Date.now() + seconds * 1000,
            restTotalSeconds: seconds,
          }
        : null
    );
  };

  const handleAdjustRest = (deltaSeconds: number) => {
    setActiveWorkout((prev) => {
      if (!prev) return null;
      const base = prev.restEndTime ?? Date.now();
      return {
        ...prev,
        restEndTime: Math.max(Date.now() + 1000, base + deltaSeconds * 1000),
      };
    });
  };

  const handleSkipRest = () => {
    setRestRemainingSeconds(0);
    setActiveWorkout((prev) => (prev ? { ...prev, restEndTime: null } : null));
  };

  const handleFinishWorkout = () => {
    if (!activeWorkout) return;
    const completedSets = activeWorkout.exercises.flatMap((ex) =>
      ex.sets
        .filter((s) => s.completed)
        .map((s) => ({
          exerciseName: ex.name,
          setNumber: s.setNumber,
          actualWeight: s.weight,
          actualReps: s.reps,
          unit: ex.unit,
        }))
    );

    if (completedSets.length === 0) return;

    const totalVolumeKg = completedSets.reduce((acc, s) => {
      const mult = s.unit === 'lb' ? 0.45359237 : 1;
      return acc + s.actualWeight * mult * s.actualReps;
    }, 0);

    const finishedAt = Date.now();
    const session: WorkoutSession = {
      id: `session-${finishedAt}`,
      routineId: activeWorkout.routineId,
      routineName: activeWorkout.routineName,
      startedAt: activeWorkout.startedAt,
      finishedAt,
      durationSeconds: Math.max(1, Math.round((finishedAt - activeWorkout.startedAt) / 1000)),
      totalVolumeKg,
      completedSetsCount: completedSets.length,
      sets: completedSets,
    };

    setHistory((prev) => [session, ...prev]);
    setActiveWorkout(null);
    setRestRemainingSeconds(0);
    setRestJustFinished(false);
    setActiveTab('history');
  };

  const handleDiscardWorkout = () => {
    setActiveWorkout(null);
    setRestRemainingSeconds(0);
    setRestJustFinished(false);
  };

  const navItems: { id: AppTab; label: string; icon: typeof Dumbbell }[] = [
    { id: 'routines', label: 'Rutinas', icon: Dumbbell },
    { id: 'active', label: 'Entreno', icon: PlayCircle },
    { id: 'history', label: 'Progreso', icon: History },
    { id: 'settings', label: 'Ajustes', icon: Settings },
    { id: 'android', label: 'Kotlin APK', icon: Code2 },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F4F6F8] pb-24 md:pb-10">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0D10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('routines')}
            className="font-display text-xl font-extrabold tracking-tight text-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            GymTrack
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                    isActive
                      ? 'text-[#C4F82A] underline underline-offset-8 decoration-2'
                      : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {activeWorkout ? (
              <button
                type="button"
                onClick={() => setActiveTab('active')}
                className="rounded-xl bg-[#FF7A2F] px-4 py-2 text-xs font-bold text-[#0B0D10] hover:bg-[#ff9152] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {restRemainingSeconds > 0
                  ? `Descanso ${restRemainingSeconds}s`
                  : 'Entreno Activo'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className="rounded-xl bg-[#C4F82A] px-4 py-2 text-xs font-bold text-[#0B0D10] hover:bg-[#d2ff4d] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Ver Código Kotlin
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'routines' && (
          <RoutinesView
            routines={routines}
            defaultUnit={settings.defaultUnit}
            hasActiveWorkout={Boolean(activeWorkout)}
            onStartWorkout={handleStartWorkout}
            onSaveRoutine={handleSaveRoutine}
            onDeleteRoutine={handleDeleteRoutine}
            onSaveExercise={handleSaveExercise}
            onDeleteExercise={handleDeleteExercise}
          />
        )}

        {activeTab === 'active' && (
          <ActiveWorkoutView
            activeWorkout={activeWorkout}
            restRemainingSeconds={restRemainingSeconds}
            restJustFinished={restJustFinished}
            onDismissRestNotice={() => setRestJustFinished(false)}
            onToggleSet={handleToggleSet}
            onUpdateSetValues={handleUpdateSetValues}
            onStartRest={handleStartRest}
            onAdjustRest={handleAdjustRest}
            onSkipRest={handleSkipRest}
            onFinishWorkout={handleFinishWorkout}
            onDiscardWorkout={handleDiscardWorkout}
            onGoToRoutines={() => setActiveTab('routines')}
          />
        )}

        {activeTab === 'history' && <HistoryProgressView history={history} />}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(patch) =>
              setSettings((prev) => ({ ...prev, ...patch }))
            }
            onOpenAndroidCode={() => setActiveTab('android')}
          />
        )}

        {activeTab === 'android' && <AndroidCodeExplorer />}
      </main>

      {/* Bottom Tab Bar para móvil (zona del pulgar <= 15% altura) */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-white/[0.08] bg-[#12151B]/95 backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2.5 min-h-[56px] transition-colors ${
                isActive ? 'text-[#C4F82A]' : 'text-[#A0AAB8]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="mt-1 text-[11px] font-semibold leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
