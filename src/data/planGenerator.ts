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
  if (goal === 'postura_correccion') {
    const allDays: DayBlueprint[] = [
      {
        title: 'Postura Cervical y Espalda Alta',
        splitTag: 'Día 1 · Antijoroba',
        exerciseIds: [
          'cat-shoulder-mobility',
          'cat-wall-angels',
          'cat-chin-tucks',
          'cat-doorway-pec-stretch',
          'cat-face-pulls',
          'cat-submental-massage',
        ],
      },
      {
        title: 'Movilidad Dorsal y Mandibular',
        splitTag: 'Día 2 · Columna y Cuello',
        exerciseIds: [
          'cat-cat-cow',
          'cat-thoracic-quadruped',
          'cat-thoracic-extension',
          'cat-mewing',
          'cat-jaw-resistance',
          'cat-diaphragmatic-breath',
        ],
      },
      {
        title: 'Estabilidad Escapular y Core',
        splitTag: 'Día 3 · Corrección',
        exerciseIds: [
          'cat-wall-angels',
          'cat-band-chest-pullapart',
          'cat-bird-dog',
          'cat-dead-bug',
          'cat-chin-tucks',
          'cat-physiological-sigh',
        ],
      },
      {
        title: 'Cadena Posterior y Cuello',
        splitTag: 'Día 4 · Alineación',
        exerciseIds: [
          'cat-cat-cow',
          'cat-superman',
          'cat-band-seated-row',
          'cat-doorway-pec-stretch',
          'cat-mewing',
          'cat-diaphragmatic-breath',
        ],
      },
      {
        title: 'Descarga Cervical y Movilidad',
        splitTag: 'Día 5 · Recuperación',
        exerciseIds: [
          'cat-thoracic-quadruped',
          'cat-hamstring-stretch',
          'cat-chin-tucks',
          'cat-submental-massage',
          'cat-jaw-resistance',
          'cat-box-breathing',
        ],
      },
    ];
    return allDays.slice(0, days);
  }

  if (goal === 'pelvico_respiracion') {
    const allDays: DayBlueprint[] = [
      {
        title: 'Control Pélvico y Diafragma',
        splitTag: 'Día 1 · Base Pélvica',
        exerciseIds: [
          'cat-diaphragmatic-breath',
          'cat-kegel-supine',
          'cat-kegel-fast',
          'cat-glute-bridge-pelvic',
          'cat-dead-bug',
          'cat-physiological-sigh',
        ],
      },
      {
        title: 'Resistencia Pélvica y Cadera',
        splitTag: 'Día 2 · Cadera y Core',
        exerciseIds: [
          'cat-hip-opener',
          'cat-kegel-hold',
          'cat-kegel-seated',
          'cat-bird-dog',
          'cat-pelvic-happy-baby',
          'cat-nadi-shodhana',
        ],
      },
      {
        title: 'Integración Postural y Respiración',
        splitTag: 'Día 3 · Equilibrio',
        exerciseIds: [
          'cat-box-breathing',
          'cat-glute-bridge-pelvic',
          'cat-kegel-seated',
          'cat-side-plank',
          'cat-pelvic-happy-baby',
          'cat-physiological-sigh',
        ],
      },
      {
        title: 'Fuerza Suave de Core y Pelvis',
        splitTag: 'Día 4 · Estabilidad',
        exerciseIds: [
          'cat-diaphragmatic-breath',
          'cat-kegel-supine',
          'cat-kegel-fast',
          'cat-band-monster-walk',
          'cat-hip-opener',
          'cat-nadi-shodhana',
        ],
      },
      {
        title: 'Descarga Pélvica y Calma Neural',
        splitTag: 'Día 5 · Relajación',
        exerciseIds: [
          'cat-pelvic-happy-baby',
          'cat-hamstring-stretch',
          'cat-kegel-hold',
          'cat-diaphragmatic-breath',
          'cat-physiological-sigh',
        ],
      },
    ];
    return allDays.slice(0, days);
  }

  const pressMain =
    equipment === 'gimnasio'
      ? 'cat-bench-press'
      : equipment === 'mancuernas'
        ? 'cat-incline-db-press'
        : 'cat-pushups';

  const pressSec =
    equipment === 'gimnasio'
      ? 'cat-incline-db-press'
      : equipment === 'mancuernas'
        ? 'cat-chest-flyes'
        : 'cat-diamond-pushups';

  const pullMain =
    equipment === 'gimnasio'
      ? 'cat-lat-pulldown'
      : equipment === 'mancuernas'
        ? 'cat-dumbbell-row'
        : 'cat-wall-angels';

  const pullSec =
    equipment === 'gimnasio'
      ? 'cat-barbell-row'
      : equipment === 'mancuernas'
        ? 'cat-band-seated-row'
        : 'cat-superman';

  const squatMain =
    equipment === 'gimnasio'
      ? 'cat-squat'
      : equipment === 'mancuernas'
        ? 'cat-bulgarian-squat'
        : 'cat-lunges';

  const hingeMain =
    equipment === 'gimnasio'
      ? 'cat-romanian-deadlift'
      : equipment === 'mancuernas'
        ? 'cat-hip-thrust'
        : 'cat-glute-bridge-pelvic';

  const armIso =
    equipment === 'gimnasio'
      ? 'cat-hammer-curl'
      : equipment === 'mancuernas'
        ? 'cat-band-triceps-ext'
        : 'cat-bench-dips';

  if (days === 2) {
    return [
      {
        title: 'Día 1 · Full Body A (Empuje y Cuádriceps)',
        splitTag: 'Día 1 · Full Body',
        exerciseIds: [
          'cat-shoulder-mobility',
          squatMain,
          pressMain,
          pullMain,
          'cat-lateral-raises',
          'cat-dead-bug',
        ],
      },
      {
        title: 'Día 2 · Full Body B (Posterior y Brazos)',
        splitTag: 'Día 2 · Full Body',
        exerciseIds: [
          'cat-hip-opener',
          hingeMain,
          pressSec,
          pullSec,
          armIso,
          'cat-plank',
        ],
      },
    ];
  }

  if (days === 3) {
    return [
      {
        title: 'Día 1 · Empuje (Pecho, Hombro, Tríceps)',
        splitTag: 'Día 1 · Empuje',
        exerciseIds: [
          'cat-shoulder-mobility',
          pressMain,
          pressSec,
          'cat-lateral-raises',
          armIso,
          'cat-plank',
        ],
      },
      {
        title: 'Día 2 · Tirón (Espalda, Bíceps, Postura)',
        splitTag: 'Día 2 · Tirón',
        exerciseIds: [
          'cat-cat-cow',
          pullMain,
          pullSec,
          'cat-face-pulls',
          'cat-hammer-curl',
          'cat-dead-bug',
        ],
      },
      {
        title: 'Día 3 · Piernas, Glúteos y Core',
        splitTag: 'Día 3 · Piernas',
        exerciseIds: [
          'cat-hip-opener',
          squatMain,
          hingeMain,
          'cat-calf-raises',
          'cat-russian-twists',
          'cat-physiological-sigh',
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
          pressSec,
          'cat-lateral-raises',
          'cat-bench-dips',
          'cat-dead-bug',
        ],
      },
      {
        title: 'Día 2 · Pierna Cuádriceps y Gemelos',
        splitTag: 'Día 2 · Pierna A',
        exerciseIds: [
          'cat-hip-opener',
          squatMain,
          'cat-bulgarian-squat',
          'cat-calf-raises',
          'cat-leg-raises',
        ],
      },
      {
        title: 'Día 3 · Torso Tirón y Postura',
        splitTag: 'Día 3 · Torso B',
        exerciseIds: [
          'cat-cat-cow',
          pullMain,
          pullSec,
          'cat-face-pulls',
          'cat-hammer-curl',
          'cat-side-plank',
        ],
      },
      {
        title: 'Día 4 · Pierna Posterior y Glúteos',
        splitTag: 'Día 4 · Pierna B',
        exerciseIds: [
          'cat-hip-opener',
          hingeMain,
          'cat-hip-thrust',
          'cat-band-monster-walk',
          'cat-bird-dog',
          'cat-physiological-sigh',
        ],
      },
    ];
  }

  return [
    {
      title: 'Día 1 · Pecho y Core',
      splitTag: 'Día 1 · Pecho',
      exerciseIds: [
        'cat-shoulder-mobility',
        pressMain,
        pressSec,
        'cat-pushups',
        'cat-dead-bug',
      ],
    },
    {
      title: 'Día 2 · Espalda y Postura',
      splitTag: 'Día 2 · Espalda',
      exerciseIds: [
        'cat-cat-cow',
        pullMain,
        pullSec,
        'cat-face-pulls',
        'cat-superman',
      ],
    },
    {
      title: 'Día 3 · Piernas y Gemelos',
      splitTag: 'Día 3 · Piernas',
      exerciseIds: [
        'cat-hip-opener',
        squatMain,
        hingeMain,
        'cat-bulgarian-squat',
        'cat-calf-raises',
      ],
    },
    {
      title: 'Día 4 · Hombros y Brazos',
      splitTag: 'Día 4 · Hombros/Brazos',
      exerciseIds: [
        'cat-band-chest-pullapart',
        'cat-lateral-raises',
        'cat-hammer-curl',
        'cat-bench-dips',
        'cat-band-triceps-ext',
      ],
    },
    {
      title: 'Día 5 · Glúteos, Core y Salud',
      splitTag: 'Día 5 · Full Core',
      exerciseIds: [
        'cat-hip-thrust',
        'cat-band-monster-walk',
        'cat-russian-twists',
        'cat-side-plank',
        'cat-physiological-sigh',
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
  const clampedDays = Math.max(2, Math.min(5, daysPerWeek));
  const blueprints = buildDayBlueprints(goal, clampedDays, equipment);
  const catalogById = new Map(EXERCISE_CATALOG.map((item) => [item.id, item]));
  const baseStamp = Date.now();

  return blueprints.map((day, dayIdx) => {
    const exercises: Exercise[] = day.exerciseIds.map((catId, exIdx) => {
      const cat = catalogById.get(catId) ?? EXERCISE_CATALOG[0];
      const rawWeight =
        equipment === 'sin_equipo'
          ? 0
          : equipment === 'mancuernas' && cat.baseWeightKg > 35
            ? 18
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
