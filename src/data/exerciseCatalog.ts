import {
  CatalogExercise,
  DifficultyLevel,
  ExerciseCategory,
  MuscleGroup,
} from '../types/gym';

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; description: string }
> = {
  facil: {
    label: 'Fácil',
    description: '2 series · menor volumen · descanso amplio',
  },
  normal: {
    label: 'Normal',
    description: '3-4 series · intensidad equilibrada',
  },
  dificil: {
    label: 'Difícil',
    description: '4-5 series · mayor intensidad · descanso corto',
  },
};

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  strength: 'Fuerza y Gimnasio',
  posture: 'Postura y Corrección',
  pelvic_floor: 'Suelo Pélvico (Kegel)',
  breathing_mobility: 'Respiración y Movilidad',
};

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Pectorales',
  back: 'Espalda y Dorsales',
  shoulders: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  core: 'Core y Diafragma',
  quads: 'Cuádriceps',
  hamstrings: 'Isquiotibiales',
  glutes: 'Glúteos',
  neck_jaw: 'Cuello y Submentoniana',
  pelvic_floor: 'Suelo Pélvico',
  hips_flexors: 'Cadera',
};

export function getAdjustedSets(baseSets: number, level: DifficultyLevel): number {
  if (level === 'facil') return Math.max(2, baseSets - 1);
  if (level === 'dificil') return Math.min(6, baseSets + 1);
  return baseSets;
}

export function getAdjustedRest(baseRest: number, level: DifficultyLevel): number {
  if (level === 'facil') return Math.min(180, baseRest + 30);
  if (level === 'dificil') return Math.max(30, baseRest - 20);
  return baseRest;
}

export function getAdjustedReps(ex: CatalogExercise, level: DifficultyLevel): string {
  if (ex.mode === 'kegel_cycle') {
    const c = ex.contractSeconds ?? 5;
    const r = ex.relaxSeconds ?? 5;
    if (level === 'facil') return `${Math.max(2, c - 1)}s / ${r + 2}s`;
    if (level === 'dificil') return `${c + 3}s / ${Math.max(2, r - 1)}s`;
    return `${c}s / ${r}s`;
  }
  if (ex.mode === 'breath_box') {
    if (level === 'facil') return '4 ciclos (4-4-4-4)';
    if (level === 'dificil') return '10 ciclos (5-5-5-5)';
    return '6 ciclos (4-4-4-4)';
  }
  if (ex.mode === 'timed_hold') {
    if (level === 'facil') return '20-30s';
    if (level === 'dificil') return '45-60s';
    return ex.baseReps;
  }
  if (level === 'facil') return '6-8';
  if (level === 'dificil') return '12-15';
  return ex.baseReps;
}

export const EXERCISE_CATALOG: CatalogExercise[] = [
  // 1. Fuerza y Gimnasio
  {
    id: 'cat-squat',
    name: 'Sentadilla Libre',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    baseSets: 4,
    baseReps: '8-10',
    baseWeightKg: 80,
    baseRestSeconds: 120,
    benefits:
      'Desarrolla fuerza y masa muscular en todo el tren inferior, mejora la estabilidad del core y fortalece caderas y rodillas.',
    activatedZonesSummary:
      'Cuádriceps, glúteos mayores, isquiotibiales y zona lumbar/abdomen como estabilizadores.',
    techniqueTips:
      'Mantén los pies al ancho de hombros, pecho erguido y rodillas alineadas con las puntas de los pies al bajar.',
  },
  {
    id: 'cat-bench-press',
    name: 'Press de Banca Plano',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    baseSets: 4,
    baseReps: '8-10',
    baseWeightKg: 70,
    baseRestSeconds: 120,
    benefits:
      'Ejercicio principal de empuje horizontal para ganar fuerza y volumen en pecho, hombros anteriores y tríceps.',
    activatedZonesSummary: 'Pectoral mayor, deltoides anterior y tríceps braquial.',
    techniqueTips:
      'Retrae y deprime las escápulas contra el banco, apoya firme los pies en el suelo y baja la barra controlada al esternón.',
  },
  {
    id: 'cat-deadlift',
    name: 'Peso Muerto',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    primaryMuscles: ['hamstrings', 'glutes', 'back'],
    secondaryMuscles: ['core', 'quads'],
    baseSets: 4,
    baseReps: '5-8',
    baseWeightKg: 100,
    baseRestSeconds: 150,
    benefits:
      'Fortalece toda la cadena posterior, protege la espalda baja con buena técnica y aumenta la fuerza global del cuerpo.',
    activatedZonesSummary:
      'Isquiotibiales, glúteos, erectores espinales, dorsales y abdomen.',
    techniqueTips:
      'Mantén la barra pegada a las espinillas, espalda neutra sin redondear y empuja el suelo con las piernas al despegar.',
  },
  {
    id: 'cat-pullups',
    name: 'Dominadas',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders', 'core'],
    baseSets: 4,
    baseReps: '6-10',
    baseWeightKg: 0,
    baseRestSeconds: 120,
    benefits:
      'Ensancha la espalda, mejora la tracción vertical y corrige desequilibrios posturales por exceso de trabajo sentado.',
    activatedZonesSummary: 'Dorsal ancho, trapecio medio e inferior, romboides y bíceps.',
    techniqueTips:
      'Inicia bajando los hombros lejos de las orejas antes de flexionar los codos y lleva el pecho hacia la barra.',
  },
  {
    id: 'cat-plank',
    name: 'Plancha Abdominal',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders', 'glutes'],
    baseSets: 3,
    baseReps: '35-45s',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Construye resistencia profunda del core anti-extensión, estabiliza la columna y reduce molestias lumbares.',
    activatedZonesSummary:
      'Transverso abdominal, recto abdominal, oblicuos, glúteos y serratos.',
    techniqueTips:
      'Aprieta glúteos y abdomen, mantén la pelvis neutra sin dejar caer la cadera y empuja el suelo con los antebrazos.',
  },

  // 2. Postura y Corrección (Joroba / Papada)
  {
    id: 'cat-wall-angels',
    name: 'Retracción Escapular en Pared',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    primaryMuscles: ['back', 'shoulders'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '10-12',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Revierte los hombros redondeados hacia adelante (hipercifosis o joroba) activando la musculatura alta de la espalda.',
    activatedZonesSummary: 'Trapecio medio/inferior, romboides y manguito rotador externo.',
    techniqueTips:
      'Pega zona lumbar, espalda alta y cabeza a la pared; desliza los brazos hacia arriba manteniendo codos y muñecas cerca de la pared.',
  },
  {
    id: 'cat-doorway-pec-stretch',
    name: 'Estiramiento de Pectoral en Marco',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders'],
    baseSets: 3,
    baseReps: '30s',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Libera la tensión crónica del pecho acortado por usar ordenador o móvil, permitiendo que los hombros vuelvan atrás.',
    activatedZonesSummary: 'Pectoral mayor, pectoral menor y deltoides anterior.',
    techniqueTips:
      'Apoya el antebrazo en el marco a 90° y da un paso suave adelante sin arquear la espalda baja.',
  },
  {
    id: 'cat-chin-tucks',
    name: 'Chin Tucks (Retracción Cervical)',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    primaryMuscles: ['neck_jaw'],
    secondaryMuscles: ['back'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Corrige la postura de cabeza adelantada ("cuello de texto"), alivia tensión cervical y estiliza la línea mandibular reduciendo la papada postural.',
    activatedZonesSummary:
      'Flexores profundos del cuello, musculatura suboccipital y región submentoniana.',
    techniqueTips:
      'Mira al frente y desliza la barbilla horizontalmente hacia atrás como haciendo doble mentón, sin inclinar la cabeza arriba ni abajo.',
  },
  {
    id: 'cat-mewing',
    name: 'Elevación de Lengua al Paladar',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    primaryMuscles: ['neck_jaw'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '30-45s',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Tonifica la musculatura submentoniana (papada), promueve la respiración nasal y refuerza una postura oral y cervical saludable.',
    activatedZonesSummary: 'Músculos suprahioideos, milohioideo y base de la lengua.',
    techniqueTips:
      'Cierra los labios suavemente, apoya toda la superficie de la lengua (incluida la parte posterior) contra el paladar sin apretar los dientes.',
  },
  {
    id: 'cat-thoracic-extension',
    name: 'Extensiones Torácicas',
    category: 'posture',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    primaryMuscles: ['back'],
    secondaryMuscles: ['chest', 'shoulders'],
    baseSets: 3,
    baseReps: '10-12',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Devuelve movilidad en extensión a la columna dorsal rígida, reduciendo la joroba dorsal y mejorando la mecánica de hombros.',
    activatedZonesSummary: 'Columna torácica, erectores dorsales y fascia pectoral.',
    techniqueTips:
      'Apoya la espalda media sobre un rodillo o respaldo bajo, sujeta la nuca con las manos y extiende suavemente hacia atrás exhalando.',
  },

  // 3. Suelo Pélvico (Kegel)
  {
    id: 'cat-kegel-fast',
    name: 'Contracciones Rápidas de Kegel',
    category: 'pelvic_floor',
    defaultDifficulty: 'facil',
    mode: 'kegel_cycle',
    primaryMuscles: ['pelvic_floor'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '10 pulsos',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    contractSeconds: 2,
    relaxSeconds: 2,
    benefits:
      'Entrena las fibras rápidas del suelo pélvico para mejorar el control ante esfuerzos repentinos, tos o saltos y la estabilidad pélvica.',
    activatedZonesSummary: 'Musculatura pubococcígea y elevador del ano.',
    techniqueTips:
      'Contrae hacia arriba y adentro como deteniendo el flujo urinario sin apretar glúteos ni muslos; relaja por completo tras cada pulso.',
  },
  {
    id: 'cat-kegel-hold',
    name: 'Contracciones Sostenidas de Kegel',
    category: 'pelvic_floor',
    defaultDifficulty: 'normal',
    mode: 'kegel_cycle',
    primaryMuscles: ['pelvic_floor'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '8 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    contractSeconds: 6,
    relaxSeconds: 6,
    benefits:
      'Aumenta la resistencia tónica del suelo pélvico, mejora el soporte visceral y fortalece la conexión con el core profundo.',
    activatedZonesSummary: 'Suelo pélvico completo y transverso abdominal profundo.',
    techniqueTips:
      'Sube la contracción de forma progresiva durante 5-10 segundos respirando con normalidad (nunca aguantes la respiración) y relaja el mismo tiempo.',
  },
  {
    id: 'cat-glute-bridge-pelvic',
    name: 'Puente de Glúteos con Activación Pélvica',
    category: 'pelvic_floor',
    defaultDifficulty: 'normal',
    mode: 'kegel_cycle',
    primaryMuscles: ['glutes', 'pelvic_floor'],
    secondaryMuscles: ['hamstrings', 'core'],
    baseSets: 3,
    baseReps: '10-12',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    contractSeconds: 5,
    relaxSeconds: 4,
    benefits:
      'Coordina la fuerza de glúteos con la activación del suelo pélvico, aliviando sobrecarga lumbar y fortaleciendo la pelvis.',
    activatedZonesSummary: 'Glúteo mayor, suelo pélvico, isquiotibiales y core.',
    techniqueTips:
      'Exhala mientras contraes el suelo pélvico y elevas la cadera apretando glúteos; mantén arriba sin hiperextender la zona lumbar.',
  },

  // 4. Respiración y Movilidad / Elásticos
  {
    id: 'cat-diaphragmatic-breath',
    name: 'Respiración Diafragmática',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'breath_box',
    primaryMuscles: ['core'],
    secondaryMuscles: ['pelvic_floor'],
    baseSets: 3,
    baseReps: '6 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    contractSeconds: 4,
    relaxSeconds: 6,
    benefits:
      'Reduce el estrés y el cortisol, optimiza la oxigenación y coordina el diafragma con el transverso abdominal y el suelo pélvico.',
    activatedZonesSummary: 'Diafragma, costillas inferiores y musculatura profunda del core.',
    techniqueTips:
      'Coloca una mano en el pecho y otra en el abdomen; inhala por la nariz expandiendo 360° el abdomen sin elevar los hombros.',
  },
  {
    id: 'cat-box-breathing',
    name: 'Respiración Cuadrada (Box Breathing 4-4-4-4)',
    category: 'breathing_mobility',
    defaultDifficulty: 'normal',
    mode: 'breath_box',
    primaryMuscles: ['core'],
    secondaryMuscles: ['neck_jaw'],
    baseSets: 3,
    baseReps: '6 ciclos (4-4-4-4)',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    contractSeconds: 4,
    relaxSeconds: 4,
    benefits:
      'Calma el sistema nervioso, mejora el enfoque mental antes de series pesadas y baja la frecuencia cardíaca entre esfuerzos.',
    activatedZonesSummary: 'Diafragma, músculos intercostales y relajación cervical.',
    techniqueTips:
      'Inhala 4 segundos, mantén el aire 4 segundos, exhala suave 4 segundos y espera 4 segundos con pulmones vacíos sin tensar el cuello.',
  },
  {
    id: 'cat-hamstring-stretch',
    name: 'Estiramiento de Isquiotibiales',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['hips_flexors', 'glutes'],
    baseSets: 3,
    baseReps: '30s por pierna',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Mejora la flexibilidad posterior de la pierna, permite una bisagra de cadera más profunda y reduce tirantez lumbar.',
    activatedZonesSummary: 'Isquiotibiales, inserción posterior de cadera y pantorrillas.',
    techniqueTips:
      'Mantén la espalda recta al inclinarte desde la cadera (no redondees la lumbar) hasta sentir tensión suave, nunca dolor agudo.',
  },
  {
    id: 'cat-shoulder-mobility',
    name: 'Movilidad de Hombros',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['back', 'chest'],
    baseSets: 3,
    baseReps: '12 círculos',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Lubrica la articulación glenohumeral, previene pinzamientos al hacer press o dominadas y mejora el rango sobre la cabeza.',
    activatedZonesSummary: 'Deltoides, manguito rotador y cintura escapular.',
    techniqueTips:
      'Con banda elástica o palo amplio, pasa los brazos lentamente de adelante hacia atrás manteniendo los codos extendidos y abdomen firme.',
  },
  {
    id: 'cat-hip-opener',
    name: 'Apertura de Cadera 90/90',
    category: 'breathing_mobility',
    defaultDifficulty: 'normal',
    mode: 'timed_hold',
    primaryMuscles: ['hips_flexors', 'glutes'],
    secondaryMuscles: ['hamstrings', 'quads'],
    baseSets: 3,
    baseReps: '30s por lado',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Desbloquea la rotación interna y externa de cadera, permitiendo sentadillas más profundas y aliviando rigidez por estar sentado.',
    activatedZonesSummary:
      'Cápsula articular de la cadera, rotadores profundos, glúteo medio y flexores.',
    techniqueTips:
      'Siéntate formando ángulos de 90° con ambas rodillas, mantén el torso largo e inclina el pecho hacia la pierna delantera exhalando.',
  },
];
