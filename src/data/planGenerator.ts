import {
  DifficultyLevel,
  EquipmentType,
  Exercise,
  Routine,
  TrainingGoal,
  WeightUnit,
} from '../types/gym';
import {
  EXERCISE_CATALOG,
  TRAINING_GOAL_META,
  getAdjustedReps,
  getAdjustedRest,
  getAdjustedSets,
} from './exerciseCatalog';

interface DayBlueprint {
  title: string;
  splitTag: string;
  exerciseIds: string[];
}

function buildDayBlueprints(
  goal: TrainingGoal,
  days: number,
  equipment: EquipmentType
): DayBlueprint[] {
  if (goal === 'postura_salud') {
    const allDays: DayBlueprint[] = [
      {
        title: 'Postura Cervical y Espalda Alta',
        splitTag: 'Día 1 · Corrección',
        exerciseIds: [
          'cat-shoulder-mobility',
          'cat-chin-tucks',
          'cat-wall-angels',
          'cat-doorway-pec-stretch',
          'cat-thoracic-extension',
          'cat-diaphragmatic-breath',
        ],
      },
      {
        title: 'Suelo Pélvico y Core Profundo',
        splitTag: 'Día 2 · Kegel y Cadera',
        exerciseIds: [
          'cat-hip-opener',
          'cat-kegel-fast',
          'cat-kegel-hold',
          'cat-glute-bridge-pelvic',
          'cat-plank',
          'cat-box-breathing',
        ],
      },
      {
        title: 'Movilidad Global y Antijoroba',
        splitTag: 'Día 3 · Movilidad',
        exerciseIds: [
          'cat-shoulder-mobility',
          'cat-thoracic-extension',
          'cat-chin-tucks',
          'cat-mewing',
          'cat-hamstring-stretch',
          'cat-diaphragmatic-breath',
        ],
      },
      {
        title: 'Activación Pélvica y Postural',
        splitTag: 'Día 4 · Integración',
        exerciseIds: [
          'cat-hip-opener',
          'cat-glute-bridge-pelvic',
          'cat-wall-angels',
          'cat-mewing',
          'cat-kegel-hold',
          'cat-box-breathing',
        ],
      },
      {
        title: 'Descarga Muscular y Respiración',
        splitTag: 'Día 5 · Recuperación',
        exerciseIds: [
          'cat-doorway-pec-stretch',
          'cat-hamstring-stretch',
          'cat-chin-tucks',
          'cat-kegel-fast',
          'cat-diaphragmatic-breath',
        ],
      },
    ];
    return allDays.slice(0, days);
  }

  const pressMain =
    equipment === 'gimnasio'
      ? 'cat-bench-press'
      : equipment === 'mancuernas'
        ? 'cat-dumbbell-press'
        : 'cat-pushups';

  const pullMain =
    equipment === 'gimnasio'
      ? 'cat-pullups'
      : equipment === 'mancuernas'
        ? 'cat-dumbbell-row'
        : 'cat-wall-angels';

  const squatMain = equipment === 'gimnasio' ? 'cat-squat' : 'cat-lunges';

  const hingeMain =
    equipment === 'gimnasio' ? 'cat-deadlift' : 'cat-glute-bridge-pelvic';

  if (days === 3) {
    return [
      {
        title: 'Día 1 · Empuje (Pecho, Hombro, Core)',
        splitTag: 'Día 1 · Empuje',
        exerciseIds: [
          'cat-shoulder-mobility',
          pressMain,
          'cat-pushups',
          'cat-doorway-pec-stretch',
          'cat-plank',
          'cat-box-breathing',
        ],
      },
      {
        title: 'Día 2 · Tirón y Postura',
        splitTag: 'Día 2 · Tirón',
        exerciseIds: [
          'cat-thoracic-extension',
          pullMain,
          'cat-dumbbell-row',
          'cat-wall-angels',
          'cat-chin-tucks',
          'cat-diaphragmatic-breath',
        ],
      },
      {
        title: 'Día 3 · Piernas y Suelo Pélvico',
        splitTag: 'Día 3 · Piernas',
        exerciseIds: [
          'cat-hip-opener',
          squatMain,
          hingeMain,
          'cat-hamstring-stretch',
          'cat-kegel-hold',
        ],
      },
    ];
  }

  if (days === 4) {
    return [
      {
        title: 'Día 1 · Torso Empuje',
        splitTag: 'Día 1 · Torso A',
        exerciseIds: [
          'cat-shoulder-mobility',
          pressMain,
          'cat-dumbbell-press',
          'cat-pushups',
          'cat-doorway-pec-stretch',
          'cat-plank',
        ],
      },
      {
        title: 'Día 2 · Pierna Fuerza y Cadera',
        splitTag: 'Día 2 · Pierna A',
        exerciseIds: [
          'cat-hip-opener',
          squatMain,
          'cat-lunges',
          'cat-glute-bridge-pelvic',
          'cat-hamstring-stretch',
        ],
      },
      {
        title: 'Día 3 · Torso Tirón y Postura',
        splitTag: 'Día 3 · Torso B',
        exerciseIds: [
          'cat-thoracic-extension',
          pullMain,
          'cat-dumbbell-row',
          'cat-wall-angels',
          'cat-chin-tucks',
          'cat-box-breathing',
        ],
      },
      {
        title: 'Día 4 · Pierna Posterior y Kegel',
        splitTag: 'Día 4 · Pierna B',
        exerciseIds: [
          'cat-hip-opener',
          hingeMain,
          squatMain,
          'cat-kegel-hold',
          'cat-plank',
          'cat-diaphragmatic-breath',
        ],
      },
    ];
  }

  return [
    {
      title: 'Día 1 · Empuje y Pecho',
      splitTag: 'Día 1 · Empuje',
      exerciseIds: [
        'cat-shoulder-mobility',
        pressMain,
        'cat-dumbbell-press',
        'cat-pushups',
        'cat-doorway-pec-stretch',
      ],
    },
    {
      title: 'Día 2 · Tirón y Espalda',
      splitTag: 'Día 2 · Tirón',
      exerciseIds: [
        'cat-thoracic-extension',
        pullMain,
        'cat-dumbbell-row',
        'cat-wall-angels',
        'cat-chin-tucks',
      ],
    },
    {
      title: 'Día 3 · Piernas y Glúteos',
      splitTag: 'Día 3 · Piernas',
      exerciseIds: [
        'cat-hip-opener',
        squatMain,
        hingeMain,
        'cat-lunges',
        'cat-hamstring-stretch',
      ],
    },
    {
      title: 'Día 4 · Torso Completo y Core',
      splitTag: 'Día 4 · Torso',
      exerciseIds: [
        'cat-shoulder-mobility',
        pressMain,
        pullMain,
        'cat-plank',
        'cat-box-breathing',
      ],
    },
    {
      title: 'Día 5 · Postura, Kegel y Movilidad',
      splitTag: 'Día 5 · Salud',
      exerciseIds: [
        'cat-chin-tucks',
        'cat-mewing',
        'cat-glute-bridge-pelvic',
        'cat-kegel-hold',
        'cat-diaphragmatic-breath',
      ],
    },
  ];
}

export function generateWeeklyPlan(
  goal: TrainingGoal,
  daysPerWeek: number,
  equipment: EquipmentType,
  difficulty: DifficultyLevel,
  unit: WeightUnit
): Routine[] {
  const clampedDays = Math.max(3, Math.min(5, daysPerWeek));
  const blueprints = buildDayBlueprints(goal, clampedDays, equipment);
  const catalogById = new Map(EXERCISE_CATALOG.map((item) => [item.id, item]));
  const baseStamp = Date.now();

  return blueprints.map((day, dayIdx) => {
    const exercises: Exercise[] = day.exerciseIds.map((catId, exIdx) => {
      const cat = catalogById.get(catId) ?? EXERCISE_CATALOG[0];
      const rawWeight =
        equipment === 'sin_equipo'
          ? 0
          : equipment === 'mancuernas' && cat.baseWeightKg > 40
            ? 20
            : cat.baseWeightKg;
      const finalWeight =
        unit === 'lb' && rawWeight > 0
          ? Math.round(rawWeight * 2.20462)
          : rawWeight;

      const baseRest = getAdjustedRest(cat.baseRestSeconds, difficulty);
      const goalRest =
        goal === 'fuerza'
          ? Math.min(180, baseRest + 30)
          : goal === 'perdida_grasa'
            ? Math.max(30, baseRest - 15)
            : baseRest;

      const baseReps = getAdjustedReps(cat, difficulty);
      const goalReps =
        goal === 'fuerza' && cat.baseWeightKg > 0
          ? '5-6'
          : goal === 'perdida_grasa' && cat.baseWeightKg > 0
            ? '12-15'
            : baseReps;

      return {
        id: `plan-ex-${baseStamp}-${dayIdx}-${exIdx}`,
        name: cat.name,
        targetSets: getAdjustedSets(cat.baseSets, difficulty),
        targetReps: goalReps,
        targetWeight: finalWeight,
        unit,
        restSeconds: goalRest,
        catalogId: cat.id,
      };
    });

    return {
      id: `plan-r-${baseStamp}-${dayIdx}`,
      name: day.title,
      splitTag: `${day.splitTag} · ${TRAINING_GOAL_META[goal].label}`,
      difficulty,
      exercises,
      createdAt: baseStamp + dayIdx,
    };
  });
}
