import {
  CatalogExercise,
  DifficultyLevel,
  EquipmentType,
  ExerciseCategory,
  MuscleGroup,
  TrainingGoal,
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

export const TRAINING_GOAL_META: Record<
  TrainingGoal,
  { label: string; subtitle: string }
> = {
  hipertrofia: {
    label: 'Ganar masa muscular',
    subtitle: 'Hipertrofia, volumen y desarrollo muscular',
  },
  perdida_grasa: {
    label: 'Bajar de peso / Tonificar',
    subtitle: 'Mayor gasto calórico y resistencia metabólica',
  },
  fuerza: {
    label: 'Fuerza y rendimiento',
    subtitle: 'Progresión de cargas máximas y levantamientos base',
  },
  postura_correccion: {
    label: 'Corregir postura (Joroba / Papada)',
    subtitle: 'Alineación cervical, escapular y espalda alta',
  },
  pelvico_respiracion: {
    label: 'Salud pélvica y Respiración',
    subtitle: 'Kegel funcional, descarga pélvica y control del estrés',
  },
};

export const EQUIPMENT_META: Record<EquipmentType, { label: string }> = {
  gimnasio: { label: 'Gimnasio completo' },
  mancuernas: { label: 'En casa con mancuernas/elásticos' },
  sin_equipo: { label: 'En casa sin equipo' },
};

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  strength: 'Fuerza y Gimnasio',
  posture: 'Postura y Corrección',
  pelvic_floor: 'Suelo Pélvico (Kegel)',
  breathing_mobility: 'Respiración y Movilidad',
  bands: 'Elásticos y Bandas',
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
  calves: 'Gemelos',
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
    animationType: 'squat',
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
    step1Instruction:
      'Colócate de pie con los pies al ancho de hombros, abdomen firme e inhala profundo llenando el core antes de descender.',
    step2Instruction:
      'Flexiona cadera y rodillas llevando los glúteos atrás y abajo hasta que los muslos queden paralelos al suelo, con la espalda neutra.',
    step3Instruction:
      'Empuja el suelo con toda la planta del pie para volver arriba y exhala al superar el punto más exigente.',
    commonMistakes:
      'Meter las rodillas hacia adentro, despegar los talones o redondear la espalda baja al fondo.',
  },
  {
    id: 'cat-bench-press',
    name: 'Press de Banca Plano',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'press',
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
    step1Instruction:
      'Acuéstate con escápulas retraídas, pies firmes en el suelo y sujeta la barra algo más ancho que los hombros.',
    step2Instruction:
      'Inhala y baja la barra de forma controlada hacia la parte media-baja del pecho manteniendo los codos a ~45°.',
    step3Instruction:
      'Empuja con fuerza hasta extender los codos sin despegar los hombros del banco y exhala al terminar el empuje.',
    commonMistakes:
      'Abrir los codos a 90° generando estrés en el hombro o rebotar la barra sobre el pecho.',
  },
  {
    id: 'cat-incline-db-press',
    name: 'Press Inclinado con Mancuernas',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['chest', 'shoulders'],
    secondaryMuscles: ['triceps'],
    baseSets: 4,
    baseReps: '8-12',
    baseWeightKg: 20,
    baseRestSeconds: 90,
    benefits:
      'Enfatiza el haz clavicular (pecho superior) y mejora la estética y estabilidad del hombro al empujar en ángulo de 30-45°.',
    activatedZonesSummary: 'Pectoral superior, deltoides anterior y tríceps.',
    techniqueTips:
      'Ajusta el banco a 30° de inclinación, junta escápulas atrás y baja las mancuernas hacia los costados del pecho alto.',
    step1Instruction:
      'Siéntate en banco inclinado a 30° con pies firmes, abdomen estable y mancuernas arriba de los hombros.',
    step2Instruction:
      'Inhala bajando las mancuernas en 2 segundos con codos ligeramente adelantados respecto a los hombros.',
    step3Instruction:
      'Exhala empujando hacia arriba en un arco natural hasta casi unirlas sobre el pecho superior.',
    commonMistakes:
      'Poner el banco demasiado vertical (a 60°) cargando en exceso el hombro o rebotar abajo.',
  },
  {
    id: 'cat-chest-flyes',
    name: 'Aperturas con Mancuernas (Flyes)',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'biceps'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 12,
    baseRestSeconds: 75,
    benefits:
      'Aísla el pectoral mayor mediante un estiramiento profundo y mejora la apertura torácica.',
    activatedZonesSummary: 'Pectoral mayor completo y deltoides anterior estabilizador.',
    techniqueTips:
      'Mantén una flexión fija y ligera en los codos (como abrazar un árbol) durante todo el recorrido.',
    step1Instruction:
      'Acuéstate en banco plano sujetando las mancuernas arriba con palmas enfrentadas y codos semiflexionados.',
    step2Instruction:
      'Inhala abriendo los brazos hacia los lados en un arco amplio hasta sentir estiramiento cómodo en el pecho.',
    step3Instruction:
      'Exhala cerrando los brazos usando el pecho hasta volver a la vertical sin chocar las pesas.',
    commonMistakes:
      'Doblar demasiado los codos convirtiendo el ejercicio en un press o bajar por debajo de la línea cómoda del hombro.',
  },
  {
    id: 'cat-lateral-raises',
    name: 'Elevaciones Laterales',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'stretch_mobility',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 8,
    baseRestSeconds: 60,
    benefits:
      'Desarrolla la porción lateral del deltoides dando mayor amplitud visual a los hombros y estabilidad escapular.',
    activatedZonesSummary: 'Deltoides lateral y supraespinoso.',
    techniqueTips:
      'Eleva liderando con los codos ligeramente por delante del torso (plano escapular) hasta la altura del hombro.',
    step1Instruction:
      'De pie con mancuernas a los lados, rodillas suaves y torso erguido sin balanceo.',
    step2Instruction:
      'Exhala elevando los brazos lateralmente con codos semiflexionados hasta formar una T.',
    step3Instruction:
      'Inhala bajando de forma lenta y controlada sin dejar caer las pesas de golpe.',
    commonMistakes:
      'Encoger los trapecios hacia las orejas o balancear la espalda baja para subir demasiado peso.',
  },
  {
    id: 'cat-face-pulls',
    name: 'Face Pulls (Postura y Hombro Posterior)',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'posture_retract',
    primaryMuscles: ['shoulders', 'back'],
    secondaryMuscles: ['biceps'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 15,
    baseRestSeconds: 60,
    benefits:
      'Equilibra la postura de hombros redondeados, fortalece el deltoides posterior y protege el manguito rotador.',
    activatedZonesSummary: 'Deltoides posterior, romboides, trapecio medio y rotadores externos.',
    techniqueTips:
      'Tira hacia la frente separando las manos y rotando los pulgares hacia atrás al final.',
    step1Instruction:
      'Sujeta la cuerda o banda a la altura de la cara, da un paso atrás y fija el abdomen.',
    step2Instruction:
      'Exhala tirando hacia la frente mientras abres los codos y llevas los nudillos atrás.',
    step3Instruction:
      'Sostén 1 segundo apretando omóplatos y regresa estirando controlado al frente.',
    commonMistakes:
      'Tirar hacia el pecho con los codos pegados al cuerpo o arquear la zona lumbar.',
  },
  {
    id: 'cat-diamond-pushups',
    name: 'Flexiones Diamantadas',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['triceps', 'chest'],
    secondaryMuscles: ['shoulders', 'core'],
    baseSets: 3,
    baseReps: '8-12',
    baseWeightKg: 0,
    baseRestSeconds: 75,
    benefits:
      'Maximiza el estímulo en tríceps y parte interna del pectoral usando solo el peso corporal.',
    activatedZonesSummary: 'Tríceps braquial, pectoral interno, deltoides anterior y core.',
    techniqueTips:
      'Junta índices y pulgares formando un diamante debajo del esternón y mantén los codos cerca del cuerpo.',
    step1Instruction:
      'Colócate en posición de plancha con las manos juntas bajo el pecho formando un triángulo.',
    step2Instruction:
      'Inhala bajando el pecho hacia las manos manteniendo glúteos y abdomen firmes.',
    step3Instruction:
      'Exhala empujando fuerte el suelo hasta extender completamente los codos.',
    commonMistakes:
      'Dejar caer la cadera o colocar las manos demasiado adelantadas respecto al rostro.',
  },
  {
    id: 'cat-pushups',
    name: 'Flexiones de Pecho',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders', 'core'],
    baseSets: 3,
    baseReps: '10-15',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Fortalece pecho, hombros, tríceps y core en cualquier lugar sin necesidad de material.',
    activatedZonesSummary:
      'Pectoral mayor, deltoides anterior, tríceps y estabilizadores abdominales.',
    techniqueTips:
      'Forma una línea rígida de cabeza a talones y baja el pecho casi hasta tocar el suelo con codos a 45°.',
    step1Instruction:
      'Coloca las manos al ancho de los hombros, cuerpo recto como tabla y abdomen activo.',
    step2Instruction:
      'Inhala mientras flexionas los codos hacia atrás (45°) bajando el pecho cerca del suelo.',
    step3Instruction:
      'Empuja con fuerza extendiendo los brazos por completo y exhala al subir.',
    commonMistakes:
      'Abrir los codos en T o dejar caer la cadera antes que el pecho.',
  },
  {
    id: 'cat-dumbbell-press',
    name: 'Press con Mancuernas',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['chest', 'shoulders'],
    secondaryMuscles: ['triceps'],
    baseSets: 4,
    baseReps: '10-12',
    baseWeightKg: 22.5,
    baseRestSeconds: 90,
    benefits:
      'Corrige asimetrías entre brazos y permite mayor recorrido natural del pectoral y hombros.',
    activatedZonesSummary: 'Pectoral mayor, deltoides anterior y tríceps.',
    techniqueTips:
      'Mantén las muñecas neutras sobre los codos y junta ligeramente las mancuernas arriba sin chocarlas.',
    step1Instruction:
      'Acuéstate o siéntate estable con escápulas apoyadas y mancuernas alineadas sobre el pecho.',
    step2Instruction:
      'Inhala bajando las mancuernas con control hasta sentir estiramiento cómodo en el pecho.',
    step3Instruction:
      'Exhala empujando en arco suave hacia arriba hasta casi juntar las mancuernas.',
    commonMistakes:
      'Dejar caer los codos por debajo del banco o perder la estabilidad de las muñecas.',
  },
  {
    id: 'cat-deadlift',
    name: 'Peso Muerto',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    animationType: 'hinge',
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
    step1Instruction:
      'Acerca las espinillas a la barra, bisagra de cadera atrás, espalda recta y toma aire bloqueando el abdomen.',
    step2Instruction:
      'Empuja el suelo con los pies manteniendo la barra pegada a las piernas mientras extiendes rodillas y cadera al unísono.',
    step3Instruction:
      'Bloquea arriba apretando glúteos (sin hiperextender la espalda), exhala suave y desciende controlando la cadera atrás.',
    commonMistakes:
      'Tirar con la espalda redondeada, alejar la barra del cuerpo o hiperextender la lumbar arriba.',
  },
  {
    id: 'cat-pullups',
    name: 'Dominadas',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    animationType: 'pull',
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
      'Inicia el movimiento bajando los hombros lejos de las orejas antes de flexionar los codos y lleva el pecho hacia la barra.',
    step1Instruction:
      'Cuelga con brazos extendidos, activa escápulas bajando los hombros e inhala antes de iniciar la subida.',
    step2Instruction:
      'Tira llevando los codos hacia abajo y atrás hasta acercar la parte alta del pecho a la barra mientras exhalas.',
    step3Instruction:
      'Desciende de forma controlada en 2-3 segundos hasta estirar por completo sin balancear las piernas.',
    commonMistakes:
      'Encoger los hombros hacia las orejas, balancearse con impulso o hacer repeticiones a medio rango.',
  },
  {
    id: 'cat-barbell-row',
    name: 'Remo con Barra',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'hinge',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders', 'core'],
    baseSets: 4,
    baseReps: '8-10',
    baseWeightKg: 55,
    baseRestSeconds: 105,
    benefits:
      'Aumenta la densidad y fuerza de toda la espalda media y alta, fortaleciendo también los erectores espinales.',
    activatedZonesSummary:
      'Dorsal ancho, romboides, trapecio medio, deltoides posterior y bíceps.',
    techniqueTips:
      'Inclina el torso ~45° con la espalda plana y lleva la barra hacia el ombligo apretando los omóplatos.',
    step1Instruction:
      'Sujeta la barra al ancho de hombros, flexiona ligeramente rodillas y lleva la cadera atrás con espalda neutra.',
    step2Instruction:
      'Exhala tirando de los codos hacia atrás hasta rozar el abdomen bajo con la barra.',
    step3Instruction:
      'Inhala descendiendo la barra de forma controlada hasta estirar los brazos por completo.',
    commonMistakes:
      'Redondear la espalda baja o levantarse bruscamente para impulsar la barra.',
  },
  {
    id: 'cat-dumbbell-row',
    name: 'Remo con Mancuerna',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'hinge',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders', 'core'],
    baseSets: 3,
    baseReps: '10-12',
    baseWeightKg: 20,
    baseRestSeconds: 90,
    benefits:
      'Engrosa la espalda media y dorsales mientras fortalece el agarre y la estabilidad antirrotación.',
    activatedZonesSummary: 'Dorsal ancho, romboides, trapecio medio y bíceps.',
    techniqueTips:
      'Lleva la mancuerna hacia la cadera (no al hombro) manteniendo el torso paralelo al suelo.',
    step1Instruction:
      'Inclina el torso con espalda neutra apoyando una mano en banco o muslo y el brazo libre extendido.',
    step2Instruction:
      'Exhala tirando del codo hacia atrás y arriba acercando la mancuerna a la cintura.',
    step3Instruction:
      'Inhala bajando despacio hasta estirar el dorsal sin girar el tronco.',
    commonMistakes:
      'Girar todo el torso para impulsar el peso o encoger el hombro al cuello.',
  },
  {
    id: 'cat-lat-pulldown',
    name: 'Jalón al Pecho',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'pull',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    baseSets: 4,
    baseReps: '10-12',
    baseWeightKg: 45,
    baseRestSeconds: 90,
    benefits:
      'Alternativa progresiva a las dominadas para ensanchar el dorsal ancho y mejorar el control escapular.',
    activatedZonesSummary: 'Dorsal ancho, redondo mayor, romboides y bíceps.',
    techniqueTips:
      'Saca pecho, deprime los hombros al iniciar el tirón y lleva la barra hasta la parte alta del esternón.',
    step1Instruction:
      'Siéntate firme con los muslos sujetos bajo los rodillos y agarra la barra algo más ancho que los hombros.',
    step2Instruction:
      'Exhala bajando los codos hacia los costados hasta acercar la barra a la clavícula.',
    step3Instruction:
      'Inhala subiendo la barra despacio hasta estirar por completo los dorsales arriba.',
    commonMistakes:
      'Inclinarse demasiado hacia atrás usando el peso del cuerpo o tirar detrás de la nuca.',
  },
  {
    id: 'cat-superman',
    name: 'Superman Lumbar',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'plank',
    primaryMuscles: ['back', 'glutes'],
    secondaryMuscles: ['core', 'shoulders'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Fortalece los erectores espinales y glúteos sin carga externa, ayudando a mantener una columna erguida.',
    activatedZonesSummary:
      'Erectores de la columna, espalda baja, glúteos y hombros posteriores.',
    techniqueTips:
      'Eleva pecho y piernas unos centímetros apretando glúteos y mirando al suelo para no forzar el cuello.',
    step1Instruction:
      'Acuéstate boca abajo sobre la colchoneta con brazos extendidos al frente y piernas juntas.',
    step2Instruction:
      'Exhala elevando suavemente brazos, pecho y muslos del suelo apretando espalda baja y glúteos.',
    step3Instruction:
      'Sostén 2 segundos arriba mirando hacia el suelo y baja inhalando de manera controlada.',
    commonMistakes:
      'Mirar hacia adelante hiperextendiendo el cuello o dar tirones bruscos con la lumbar.',
  },
  {
    id: 'cat-hammer-curl',
    name: 'Curl de Bíceps Martillo',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'pull',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['shoulders'],
    baseSets: 3,
    baseReps: '10-12',
    baseWeightKg: 12,
    baseRestSeconds: 60,
    benefits:
      'Trabaja bíceps braquial, braquial anterior y braquiorradial dando grosor al brazo y fuerza al agarre.',
    activatedZonesSummary: 'Bíceps braquial, braquial anterior y antebrazos.',
    techniqueTips:
      'Mantén las palmas enfrentadas (agarre neutro) y los codos pegados a los costados sin moverlos adelante.',
    step1Instruction:
      'De pie con una mancuerna en cada mano y palmas mirando hacia tus muslos.',
    step2Instruction:
      'Exhala flexionando los codos para subir las mancuernas hacia los hombros manteniendo codos fijos.',
    step3Instruction:
      'Inhala descendiendo en 2 segundos hasta estirar por completo el brazo sin balancearte.',
    commonMistakes:
      'Impulsar el peso con la cadera o adelantar demasiado los codos.',
  },
  {
    id: 'cat-bench-dips',
    name: 'Fondos en Banco (Dips) para Tríceps',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'shoulders'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Aísla de forma práctica los tríceps usando únicamente un banco o silla estable.',
    activatedZonesSummary: 'Tríceps braquial (tres cabezas), deltoides anterior y pectoral.',
    techniqueTips:
      'Mantén la espalda muy cerca del borde del banco y apunta los codos hacia atrás (no hacia los lados).',
    step1Instruction:
      'Apoya las manos en el borde del banco al ancho de hombros, cadera al frente y piernas extendidas o dobladas.',
    step2Instruction:
      'Inhala flexionando los codos hacia atrás hasta que los brazos formen ~90° sin hundir los hombros.',
    step3Instruction:
      'Exhala empujando fuerte el banco para extender los codos y volver arriba.',
    commonMistakes:
      'Alejar demasiado la cadera del banco o bajar en exceso doblando los hombros hacia adelante.',
  },
  {
    id: 'cat-lunges',
    name: 'Zancadas (Lunges)',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    baseSets: 3,
    baseReps: '10 por pierna',
    baseWeightKg: 15,
    baseRestSeconds: 90,
    benefits:
      'Trabajo unilateral potente para equilibrar fuerza entre piernas, mejorar coordinación y tonificar glúteos y muslos.',
    activatedZonesSummary:
      'Cuádriceps, glúteo mayor, glúteo medio estabilizador e isquiotibiales.',
    techniqueTips:
      'Da un paso amplio, mantén el torso erguido y evita que la rodilla delantera colapse hacia adentro.',
    step1Instruction:
      'De pie con pies al ancho de cadera, da un paso largo adelante manteniendo la pelvis estable.',
    step2Instruction:
      'Inhala bajando la rodilla trasera hacia el suelo hasta formar ~90° en ambas rodillas.',
    step3Instruction:
      'Exhala empujando con el talón delantero para volver firme a la posición inicial.',
    commonMistakes:
      'Dar un paso demasiado corto que sobrecarga la rodilla o perder el equilibrio lateral.',
  },
  {
    id: 'cat-bulgarian-squat',
    name: 'Sentadilla Búlgara',
    category: 'strength',
    defaultDifficulty: 'dificil',
    mode: 'reps_weight',
    animationType: 'squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    baseSets: 3,
    baseReps: '8-10 por pierna',
    baseWeightKg: 16,
    baseRestSeconds: 90,
    benefits:
      'Maximiza la hipertrofia unilateral de cuádriceps y glúteos sin necesidad de cargar grandes pesos en la columna.',
    activatedZonesSummary: 'Glúteo mayor, cuádriceps, estabilizadores de cadera y core.',
    techniqueTips:
      'Apoya el empeine trasero en un banco, inclina ligeramente el torso adelante y baja verticalmente.',
    step1Instruction:
      'Coloca un pie adelantado y el empeine del pie trasero apoyado sobre un banco o silla.',
    step2Instruction:
      'Inhala descendiendo la cadera hacia abajo y ligeramente atrás hasta que el muslo delantero quede paralelo.',
    step3Instruction:
      'Exhala empujando con toda la planta del pie delantero hasta extender pierna y cadera.',
    commonMistakes:
      'Colocar el pie trasero justo detrás del delantero (en línea estrecha) perdiendo estabilidad.',
  },
  {
    id: 'cat-calf-raises',
    name: 'Elevación de Talones (Gemelos)',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'squat',
    primaryMuscles: ['calves'],
    secondaryMuscles: ['core'],
    baseSets: 4,
    baseReps: '15-20',
    baseWeightKg: 20,
    baseRestSeconds: 60,
    benefits:
      'Fortalece gastrocnemio y sóleo, mejora la estabilidad del tobillo y la potencia en saltos y carreras.',
    activatedZonesSummary: 'Gemelos (gastrocnemio), sóleo y estabilizadores del tobillo.',
    techniqueTips:
      'Haz una pausa de 1 segundo arriba contrayendo fuerte y baja lento estirando el talón al máximo.',
    step1Instruction:
      'Apoya las puntas de los pies en un escalón o suelo manteniendo piernas rectas y abdomen firme.',
    step2Instruction:
      'Exhala elevando los talones todo lo posible sobre las puntas de los pies y mantén 1 segundo.',
    step3Instruction:
      'Inhala bajando de forma controlada en 2-3 segundos hasta sentir estiramiento completo en gemelos.',
    commonMistakes:
      'Rebotar rápido aprovechando el tendón de Aquiles o doblar las rodillas al subir.',
  },
  {
    id: 'cat-hip-thrust',
    name: 'Hip Thrust (Empuje de Cadera)',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'hinge',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'pelvic_floor'],
    baseSets: 4,
    baseReps: '10-12',
    baseWeightKg: 60,
    baseRestSeconds: 105,
    benefits:
      'Ejercicio rey para desarrollar fuerza y volumen en los glúteos con mínima fatiga en la espalda baja.',
    activatedZonesSummary: 'Glúteo mayor, glúteo medio, isquiotibiales y suelo pélvico.',
    techniqueTips:
      'Mantén la barbilla recogida mirando al frente y alinea las espinillas verticales en el punto más alto.',
    step1Instruction:
      'Apoya la parte inferior de los omóplatos en el banco con pies al ancho de hombros y rodillas dobladas.',
    step2Instruction:
      'Exhala empujando con los talones para subir la cadera hasta quedar paralelo al suelo apretando glúteos.',
    step3Instruction:
      'Mantén 1 segundo arriba con pelvis en retroversión suave e inhala bajando controlado.',
    commonMistakes:
      'Arquear la zona lumbar arriba por falta de activación abdominal o colocar los pies muy lejos.',
  },
  {
    id: 'cat-romanian-deadlift',
    name: 'Peso Muerto Rumano',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'hinge',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['back', 'core'],
    baseSets: 4,
    baseReps: '8-10',
    baseWeightKg: 60,
    baseRestSeconds: 105,
    benefits:
      'Estira y fortalece intensamente los isquiotibiales y glúteos mejorando el patrón de bisagra de cadera.',
    activatedZonesSummary: 'Isquiotibiales, glúteos mayores y erectores espinales.',
    techniqueTips:
      'Desbloquea apenas las rodillas y lleva los glúteos atrás deslizando la barra pegada a los muslos.',
    step1Instruction:
      'De pie con barra o mancuernas frente a los muslos, escápulas activas y rodillas semiflexionadas.',
    step2Instruction:
      'Inhala llevando la cadera atrás mientras bajas el peso pegado a las piernas hasta mitad de espinilla.',
    step3Instruction:
      'Exhala empujando la cadera adelante apretando glúteos para regresar a la vertical.',
    commonMistakes:
      'Flexionar demasiado las rodillas (convirtiéndolo en sentadilla) o redondear la espalda.',
  },
  {
    id: 'cat-plank',
    name: 'Plancha Abdominal',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'plank',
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
    step1Instruction:
      'Apoya antebrazos justo debajo de los hombros y puntas de los pies en línea recta de cabeza a talones.',
    step2Instruction:
      'Contrae abdomen y glúteos llevando el ombligo hacia adentro y empujando el suelo con los codos.',
    step3Instruction:
      'Mantén respiración nasal fluida (inhala 3s, exhala 3s) durante todo el tiempo objetivo sin hundir la cadera.',
    commonMistakes:
      'Dejar caer la zona lumbar arqueando la espalda o elevar demasiado los glúteos.',
  },
  {
    id: 'cat-dead-bug',
    name: 'Dead Bug (Bicho Muerto)',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'kegel_pelvic',
    primaryMuscles: ['core'],
    secondaryMuscles: ['hips_flexors', 'pelvic_floor'],
    baseSets: 3,
    baseReps: '10 por lado',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Protege la espalda baja enseñando al core profundo a estabilizar la pelvis mientras se mueven brazos y piernas.',
    activatedZonesSummary:
      'Transverso abdominal, recto abdominal, oblicuos y flexores de cadera.',
    techniqueTips:
      'Presiona constantemente la zona lumbar contra el suelo sin dejar hueco debajo de la espalda.',
    step1Instruction:
      'Acuéstate boca arriba, brazos apuntando al techo y rodillas dobladas a 90° sobre la cadera.',
    step2Instruction:
      'Exhala mientras extiendes brazo derecho atrás y pierna izquierda al frente sin despegar la lumbar.',
    step3Instruction:
      'Inhala regresando al centro y alterna el movimiento con brazo izquierdo y pierna derecha.',
    commonMistakes:
      'Dejar que la espalda baja se arquee al bajar la pierna o aguantar la respiración.',
  },
  {
    id: 'cat-leg-raises',
    name: 'Elevación de Piernas',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'hinge',
    primaryMuscles: ['core', 'hips_flexors'],
    secondaryMuscles: ['quads'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Fortalece el abdomen inferior y los flexores de cadera mejorando el control pélvico.',
    activatedZonesSummary: 'Recto abdominal inferior, transverso y psoas ilíaco.',
    techniqueTips:
      'Baja las piernas despacio y detente antes de que la espalda baja se despegue del suelo.',
    step1Instruction:
      'Acuéstate boca arriba con manos bajo los glúteos o a los lados y piernas estiradas.',
    step2Instruction:
      'Exhala elevando ambas piernas juntas hasta formar 90° con el torso.',
    step3Instruction:
      'Inhala descendiendo las piernas en 3 segundos con el abdomen apretado sin tocar el suelo.',
    commonMistakes:
      'Arquear la espalda baja al bajar las piernas o usar impulso desde los hombros.',
  },
  {
    id: 'cat-bird-dog',
    name: 'Bird-Dog (Perro de Caza)',
    category: 'strength',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'plank',
    primaryMuscles: ['core', 'back'],
    secondaryMuscles: ['glutes', 'shoulders'],
    baseSets: 3,
    baseReps: '10 por lado',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Mejora la estabilidad lumbar y escapular antirrotación, ideal para prevenir dolor de espalda.',
    activatedZonesSummary:
      'Multífidos lumbares, transverso abdominal, glúteo mayor y deltoides.',
    techniqueTips:
      'Imagina que equilibras un vaso de agua sobre la espalda baja sin girar la cadera.',
    step1Instruction:
      'Ponte en cuadrupedia (manos bajo hombros, rodillas bajo caderas) con espalda neutra.',
    step2Instruction:
      'Exhala extendiendo brazo derecho adelante y pierna izquierda atrás en línea horizontal.',
    step3Instruction:
      'Sostén 2 segundos apretando glúteo y abdomen, inhala al regresar y cambia de lado.',
    commonMistakes:
      'Subir demasiado la pierna arqueando la lumbar o rotar la cadera hacia un lado.',
  },
  {
    id: 'cat-russian-twists',
    name: 'Giros Rusos (Russian Twists)',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'stretch_mobility',
    primaryMuscles: ['core'],
    secondaryMuscles: ['hips_flexors', 'shoulders'],
    baseSets: 3,
    baseReps: '16-20 totales',
    baseWeightKg: 5,
    baseRestSeconds: 60,
    benefits:
      'Desarrolla fuerza rotacional en los oblicuos y mejora la estabilidad del tronco en deportes y levantamientos.',
    activatedZonesSummary:
      'Oblicuos internos y externos, recto abdominal y flexores de cadera.',
    techniqueTips:
      'Gira toda la caja torácica y hombros de lado a lado con pecho alto, no solo muevas las manos.',
    step1Instruction:
      'Siéntate con rodillas dobladas, talones apoyados o elevados e inclina el torso ~45° atrás.',
    step2Instruction:
      'Exhala rotando el torso hacia un lado llevando las manos o disco junto a la cadera.',
    step3Instruction:
      'Inhala pasando por el centro y exhala girando controlado hacia el lado contrario.',
    commonMistakes:
      'Encorvar la espalda hacia adelante o mover solo los brazos sin rotar los hombros.',
  },
  {
    id: 'cat-side-plank',
    name: 'Plancha Lateral',
    category: 'strength',
    defaultDifficulty: 'normal',
    mode: 'timed_hold',
    animationType: 'plank',
    primaryMuscles: ['core'],
    secondaryMuscles: ['glutes', 'shoulders'],
    baseSets: 3,
    baseReps: '30s por lado',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Fortalece oblicuos, cuadrado lumbar y glúteo medio previniendo inclinaciones laterales de cadera.',
    activatedZonesSummary:
      'Oblicuos, cuadrado lumbar, glúteo medio y estabilizadores del hombro.',
    techniqueTips:
      'Alinea codo exactamente bajo el hombro y eleva la cadera formando una línea recta de cabeza a pies.',
    step1Instruction:
      'Acuéstate de lado apoyando el antebrazo bajo el hombro con pies apilados o escalonados.',
    step2Instruction:
      'Exhala elevando la cadera del suelo activando oblicuos y glúteo lateral.',
    step3Instruction:
      'Mantén la línea recta respirando tranquilo durante el tiempo objetivo y cambia de lado.',
    commonMistakes:
      'Dejar caer la cadera al suelo o adelantar el hombro hacia la oreja.',
  },

  // 2. Postura y Corrección (Joroba / Papada)
  {
    id: 'cat-wall-angels',
    name: 'Wall Angels (Ángeles en la Pared)',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'posture_retract',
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
    step1Instruction:
      'Apoya talones, glúteos, espalda y nuca contra la pared con los brazos en W a los lados.',
    step2Instruction:
      'Inhala deslizando lentamente codos y dorsos de las manos hacia arriba formando una Y sin despegar la lumbar.',
    step3Instruction:
      'Exhala volviendo a bajar los codos hacia las costillas juntando suave las escápulas.',
    commonMistakes:
      'Arquear la espalda baja para lograr subir más los brazos o adelantar la barbilla.',
  },
  {
    id: 'cat-doorway-pec-stretch',
    name: 'Estiramiento de Pectoral en Marco',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'stretch_mobility',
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
    step1Instruction:
      'Coloca el antebrazo apoyado en el marco de la puerta con el codo a la altura del hombro.',
    step2Instruction:
      'Da un pequeño paso adelante inclinando el pecho suavemente hasta notar apertura frontal.',
    step3Instruction:
      'Respira lento y profundo manteniendo 30 segundos sin forzar la articulación del hombro.',
    commonMistakes:
      'Girar el torso bruscamente o sentir pinchazo en la parte delantera del hombro.',
  },
  {
    id: 'cat-chin-tucks',
    name: 'Chin Tucks (Retracción Cervical)',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'posture_retract',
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
    step1Instruction:
      'Siéntate o ponte de pie con hombros relajados y mirada horizontal al frente.',
    step2Instruction:
      'Exhala deslizando la cabeza y barbilla directamente hacia atrás (doble mentón) alargando la nuca.',
    step3Instruction:
      'Sostén 3 segundos la retracción sintiendo activación profunda en el cuello y relaja suavemente inhalando.',
    commonMistakes:
      'Mirar hacia abajo bajando la barbilla al pecho o tensar los trapecios.',
  },
  {
    id: 'cat-mewing',
    name: 'Elevación de Lengua al Paladar',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'posture_retract',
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
    step1Instruction:
      'Cierra los labios sin esfuerzo, deja los dientes ligeramente separados y respira por la nariz.',
    step2Instruction:
      'Traga saliva una vez para llevar el tercio posterior de la lengua suavemente al techo del paladar.',
    step3Instruction:
      'Mantén esa succión ligera durante el tiempo objetivo manteniendo los hombros y mandíbula relajados.',
    commonMistakes:
      'Apretar las muelas con fuerza (bruxismo) o presionar solo la punta de la lengua contra los dientes.',
  },
  {
    id: 'cat-thoracic-extension',
    name: 'Extensiones Torácicas',
    category: 'posture',
    defaultDifficulty: 'normal',
    mode: 'reps_weight',
    animationType: 'posture_retract',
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
    step1Instruction:
      'Apoya la zona dorsal (entre los omóplatos) en un rodillo o silla baja, manos detrás de la nuca.',
    step2Instruction:
      'Exhala mientras abres los codos y arqueas suavemente la espalda alta hacia atrás.',
    step3Instruction:
      'Inhala regresando a posición neutra sin mover la pelvis ni la espalda baja.',
    commonMistakes:
      'Forzar el cuello hacia adelante con las manos o extender desde la zona lumbar.',
  },
  {
    id: 'cat-cat-cow',
    name: 'Estiramiento Gato-Camello (Cat-Cow)',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'posture_retract',
    primaryMuscles: ['back', 'core'],
    secondaryMuscles: ['neck_jaw', 'shoulders'],
    baseSets: 3,
    baseReps: '10 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Lubrica todas las vértebras de la columna, alivia rigidez cervical/dorsal por estar sentado y coordina respiración y movimiento.',
    activatedZonesSummary: 'Columna dorsal y lumbar, abdomen y flexores cervicales.',
    techniqueTips:
      'Sincroniza cada arco con una respiración lenta: inhala al abrir pecho y exhala al redondear.',
    step1Instruction:
      'Colócate en cuadrupedia con manos debajo de hombros y rodillas debajo de caderas.',
    step2Instruction:
      'Inhala arqueando suave hacia abajo abriendo el pecho y llevando hombros atrás.',
    step3Instruction:
      'Exhala empujando el suelo para redondear la columna como un gato y recoger la barbilla.',
    commonMistakes:
      'Mover muy rápido sin controlar cada segmento vertebral o encoger los hombros.',
  },
  {
    id: 'cat-thoracic-quadruped',
    name: 'Rotación Torácica en Cuadrupedia',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'stretch_mobility',
    primaryMuscles: ['back', 'shoulders'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '8 por lado',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Devuelve rotación saludable a la espalda media para corregir la postura encorvada y liberar tensión en cuello y hombros.',
    activatedZonesSummary: 'Columna torácica, rotadores espinales, romboides y pectoral.',
    techniqueTips:
      'Mantén las caderas inmóviles sobre las rodillas para que toda la rotación salga de la espalda alta.',
    step1Instruction:
      'En cuadrupedia, coloca una mano detrás de la nuca y fija la mano opuesta en el suelo.',
    step2Instruction:
      'Inhala llevando el codo hacia abajo buscando el brazo contrario.',
    step3Instruction:
      'Exhala rotando el pecho y el codo hacia el techo siguiendo el movimiento con la mirada.',
    commonMistakes:
      'Desplazar las caderas hacia un lado o forzar el cuello con la mano.',
  },
  {
    id: 'cat-jaw-resistance',
    name: 'Resistencia Mandibular Suave',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'posture_retract',
    primaryMuscles: ['neck_jaw'],
    secondaryMuscles: ['core'],
    baseSets: 3,
    baseReps: '10 x 5s',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Tonifica suavemente la musculatura suprahioidea debajo del mentón ayudando a reafirmar la zona de la papada.',
    activatedZonesSummary:
      'Músculos suprahioideos, digástrico y flexores profundos anteriores del cuello.',
    techniqueTips:
      'Aplica una presión muy ligera y controlada con los pulgares bajo la barbilla sin generar dolor en la articulación mandibular.',
    step1Instruction:
      'Siéntate erguido con hombros abajo y coloca suavemente ambos pulgares debajo de la barbilla.',
    step2Instruction:
      'Empuja suave la barbilla hacia abajo contra la resistencia ligera de los pulgares durante 5 segundos.',
    step3Instruction:
      'Relaja por completo inhalando por la nariz antes de la siguiente activación.',
    commonMistakes:
      'Presionar con demasiada fuerza o adelantar la cabeza hacia el frente.',
  },
  {
    id: 'cat-submental-massage',
    name: 'Masaje y Drenaje Submentoniano',
    category: 'posture',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'posture_retract',
    primaryMuscles: ['neck_jaw'],
    secondaryMuscles: ['shoulders'],
    baseSets: 2,
    baseReps: '45s',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    benefits:
      'Estimula el drenaje linfático bajo la mandíbula, reduce retención de líquidos y relaja tensión facial/cervical.',
    activatedZonesSummary:
      'Región submentoniana, línea mandibular y musculatura superficial del cuello.',
    techniqueTips:
      'Realiza pases ascendentes suaves desde el centro de la barbilla hacia debajo de las orejas y luego baja por los lados del cuello.',
    step1Instruction:
      'Con piel limpia, mantén cuello largo y coloca los nudillos o dedos suaves bajo el centro de la barbilla.',
    step2Instruction:
      'Desliza con presión suave hacia afuera siguiendo la línea mandibular hasta debajo de las orejas.',
    step3Instruction:
      'Finaliza deslizando suavemente hacia las clavículas para favorecer el drenaje respirando lento.',
    commonMistakes:
      'Frotar con fuerza excesiva irritando la piel o comprimir la zona central de la garganta.',
  },

  // 3. Elásticos / Bandas de resistencia
  {
    id: 'cat-band-seated-row',
    name: 'Remo Sentado con Banda Elástica',
    category: 'bands',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'pull',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Fortalece romboides y dorsales en casa con tensión constante, ayudando a corregir la postura encorvada.',
    activatedZonesSummary: 'Espalda media, dorsales, romboides y bíceps.',
    techniqueTips:
      'Mantén el pecho alto y la columna recta sin redondear la lumbar al sujetar la banda en los pies.',
    step1Instruction:
      'Siéntate con piernas extendidas o semiflexionadas, pasa la banda por las plantas de los pies y tómala firme.',
    step2Instruction:
      'Exhala tirando de los codos hacia atrás juntando las escápulas durante 1 segundo.',
    step3Instruction:
      'Inhala volviendo lento al frente manteniendo ligera tensión en el elástico.',
    commonMistakes:
      'Encorvar la espalda baja o subir los hombros hacia las orejas al tirar.',
  },
  {
    id: 'cat-band-chest-pullapart',
    name: 'Apertura de Pecho con Banda (Pull-Apart)',
    category: 'bands',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'posture_retract',
    primaryMuscles: ['shoulders', 'back'],
    secondaryMuscles: ['triceps', 'chest'],
    baseSets: 3,
    baseReps: '15',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Abre el pecho acortado y fortalece la parte trasera de hombros y espalda alta en menos de 2 minutos.',
    activatedZonesSummary: 'Deltoides posterior, trapecio medio y romboides.',
    techniqueTips:
      'Brazos extendidos al frente sin doblar codos y costillas abajo sin arquear la espalda.',
    step1Instruction:
      'De pie, sujeta la banda elástica al ancho de hombros frente al pecho con brazos rectos.',
    step2Instruction:
      'Exhala abriendo los brazos hacia los lados hasta que la banda toque suavemente el pecho.',
    step3Instruction:
      'Inhala cerrando lento al frente controlando el retorno del elástico.',
    commonMistakes:
      'Arquear la zona lumbar al abrir o doblar los codos para compensar.',
  },
  {
    id: 'cat-band-monster-walk',
    name: 'Caminata Lateral con Banda (Monster Walk)',
    category: 'bands',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'squat',
    primaryMuscles: ['glutes', 'hips_flexors'],
    secondaryMuscles: ['quads', 'core'],
    baseSets: 3,
    baseReps: '12 pasos por lado',
    baseWeightKg: 0,
    baseRestSeconds: 60,
    benefits:
      'Activa el glúteo medio estabilizador, mejora la alineación de rodillas en sentadillas y protege la cadera.',
    activatedZonesSummary:
      'Glúteo medio, glúteo menor, tensor de la fascia lata y cuádriceps.',
    techniqueTips:
      'Mantén las puntas de los pies mirando al frente y evita que la rodilla se meta hacia adentro.',
    step1Instruction:
      'Coloca una mini banda sobre las rodillas o tobillos y baja a una cuarta de sentadilla.',
    step2Instruction:
      'Da un paso lateral controlado con una pierna manteniendo tensión constante en la banda.',
    step3Instruction:
      'Acerca la otra pierna sin juntar del todo los pies para no perder la tensión y completa la serie.',
    commonMistakes:
      'Balancear el tronco de lado a lado o arrastrar los pies perdiendo la tensión elástica.',
  },
  {
    id: 'cat-band-triceps-ext',
    name: 'Extensión de Tríceps con Banda',
    category: 'bands',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'press',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['shoulders', 'core'],
    baseSets: 3,
    baseReps: '12-15',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    benefits:
      'Aísla los tríceps con resistencia progresiva suave para las articulaciones del codo.',
    activatedZonesSummary: 'Tríceps braquial completo y estabilizadores escapulares.',
    techniqueTips:
      'Mantén los codos fijos pegados a los costados o sobre la cabeza según el anclaje, moviendo solo el antebrazo.',
    step1Instruction:
      'Pisa un extremo de la banda o ánclala arriba y sujeta el otro extremo con codos pegados y flexionados.',
    step2Instruction:
      'Exhala extendiendo los codos por completo apretando los tríceps al final del recorrido.',
    step3Instruction:
      'Inhala volviendo de forma lenta a 90° sin dejar que los codos se separen.',
    commonMistakes:
      'Mover los hombros adelante y atrás para ayudar en la extensión.',
  },

  // 4. Suelo Pélvico (Kegel)
  {
    id: 'cat-kegel-fast',
    name: 'Contracciones Rápidas de Kegel',
    category: 'pelvic_floor',
    defaultDifficulty: 'facil',
    mode: 'kegel_cycle',
    animationType: 'kegel_pelvic',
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
    step1Instruction:
      'Recuéstate o siéntate cómodo con rodillas relajadas, inhala y suelta por completo la pelvis.',
    step2Instruction:
      'Al exhalar, realiza una contracción rápida y firme elevando el suelo pélvico hacia adentro (2s).',
    step3Instruction:
      'Inhala soltando por completo la tensión durante 2 segundos antes del siguiente pulso.',
    commonMistakes:
      'Apretar glúteos, muslos internos o contener la respiración durante los pulsos.',
  },
  {
    id: 'cat-kegel-hold',
    name: 'Contracciones Sostenidas de Kegel',
    category: 'pelvic_floor',
    defaultDifficulty: 'normal',
    mode: 'kegel_cycle',
    animationType: 'kegel_pelvic',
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
    step1Instruction:
      'Adopta una postura neutra sentado o boca arriba con piernas relajadas y respiración tranquila.',
    step2Instruction:
      'Contrae suavemente el suelo pélvico hacia arriba y mantén la activación 6 segundos sin dejar de respirar.',
    step3Instruction:
      'Relaja de forma consciente y total durante 6 segundos antes de iniciar la siguiente repetición.',
    commonMistakes:
      'Empujar hacia abajo en vez de elevar hacia adentro o bloquear el diafragma sin respirar.',
  },
  {
    id: 'cat-kegel-supine',
    name: 'Kegel Acostado (Descarga Pélvica)',
    category: 'pelvic_floor',
    defaultDifficulty: 'facil',
    mode: 'kegel_cycle',
    animationType: 'kegel_pelvic',
    primaryMuscles: ['pelvic_floor'],
    secondaryMuscles: ['core', 'hips_flexors'],
    baseSets: 3,
    baseReps: '8 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    contractSeconds: 5,
    relaxSeconds: 5,
    benefits:
      'Elimina la carga gravitacional sobre la pelvis permitiendo aislar con mucha precisión la contracción y relajación pélvica.',
    activatedZonesSummary: 'Elevador del ano, pubococcígeo y transverso abdominal.',
    techniqueTips:
      'Usa una almohada bajo la cabeza y mantén rodillas flexionadas apoyando los pies para relajar el abdomen.',
    step1Instruction:
      'Acuéstate boca arriba con rodillas dobladas al ancho de cadera e inhala expandiendo el abdomen.',
    step2Instruction:
      'Exhala elevando suavemente el suelo pélvico hacia adentro durante 5 segundos sin apretar glúteos.',
    step3Instruction:
      'Inhala soltando por completo la musculatura pélvica durante 5 segundos sintiendo cómo desciende.',
    commonMistakes:
      'Apretar los muslos internos entre sí o despegar la cadera del suelo.',
  },
  {
    id: 'cat-kegel-seated',
    name: 'Kegel Sentado (Control Postural)',
    category: 'pelvic_floor',
    defaultDifficulty: 'normal',
    mode: 'kegel_cycle',
    animationType: 'kegel_pelvic',
    primaryMuscles: ['pelvic_floor', 'core'],
    secondaryMuscles: ['back'],
    baseSets: 3,
    baseReps: '10 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 45,
    contractSeconds: 5,
    relaxSeconds: 5,
    benefits:
      'Entrena el suelo pélvico en postura funcional sentado contra gravedad, ideal para integrar en la rutina diaria.',
    activatedZonesSummary:
      'Suelo pélvico completo, diafragma y estabilizadores posturales.',
    techniqueTips:
      'Siéntate sobre los isquiones (huesos de la pelvis) con columna larga y siente cómo el periné se despega ligeramente del asiento al contraer.',
    step1Instruction:
      'Siéntate erguido en silla firme con pies apoyados en el suelo y hombros relajados.',
    step2Instruction:
      'Exhala elevando suavemente el centro del periné lejos del asiento durante 5 segundos.',
    step3Instruction:
      'Inhala relajando por completo hasta volver a sentir el apoyo suave sobre la silla durante 5 segundos.',
    commonMistakes:
      'Encorvar la espalda hacia atrás sobre el coxis o contener el aire.',
  },
  {
    id: 'cat-glute-bridge-pelvic',
    name: 'Puente de Glúteos con Activación Pélvica',
    category: 'pelvic_floor',
    defaultDifficulty: 'normal',
    mode: 'kegel_cycle',
    animationType: 'hinge',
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
    step1Instruction:
      'Acuéstate boca arriba con rodillas flexionadas, pies apoyados al ancho de cadera e inhala.',
    step2Instruction:
      'Exhala, activa suavemente el suelo pélvico y eleva la cadera apretando glúteos hasta alinear rodillas y hombros.',
    step3Instruction:
      'Mantén 3-5 segundos arriba y desciende vértebra a vértebra relajando la pelvis al tocar el suelo.',
    commonMistakes:
      'Arquear en exceso la espalda baja arriba o separar demasiado las rodillas.',
  },
  {
    id: 'cat-pelvic-happy-baby',
    name: 'Relajación Suelo Pélvico (Happy Baby)',
    category: 'pelvic_floor',
    defaultDifficulty: 'facil',
    mode: 'breath_box',
    animationType: 'stretch_mobility',
    primaryMuscles: ['pelvic_floor', 'hips_flexors'],
    secondaryMuscles: ['glutes', 'core'],
    baseSets: 2,
    baseReps: '6 respiraciones',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    contractSeconds: 5,
    relaxSeconds: 6,
    benefits:
      'Libera la hipertonía o exceso de tensión del suelo pélvico y aductores, equilibrando el trabajo de contracciones Kegel.',
    activatedZonesSummary:
      'Musculatura pélvica en estiramiento, flexores de cadera y zona lumbar.',
    techniqueTips:
      'Mantén el sacro apoyado en el suelo y dirige mentalmente la inhalación hacia la parte baja de la pelvis.',
    step1Instruction:
      'Acuéstate boca arriba, flexiona rodillas hacia las axilas y sujeta los bordes externos de pies o pantorrillas.',
    step2Instruction:
      'Inhala profundo en 5 segundos sintiendo cómo el abdomen y el suelo pélvico se abren y relajan.',
    step3Instruction:
      'Exhala lento en 6 segundos dejando caer el peso de las piernas suavemente hacia abajo.',
    commonMistakes:
      'Despegar demasiado los glúteos del suelo o tensar cuello y hombros al sujetar los pies.',
  },

  // 5. Respiración y Movilidad
  {
    id: 'cat-diaphragmatic-breath',
    name: 'Respiración Diafragmática',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'breath_box',
    animationType: 'breathing',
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
    step1Instruction:
      'Siéntate o recuéstate con una mano en el pecho y otra sobre el abdomen, hombros sueltos.',
    step2Instruction:
      'Inhala por la nariz en 4 segundos notando cómo el abdomen y costillas bajas se expanden suavemente.',
    step3Instruction:
      'Exhala lento en 6 segundos por la boca o nariz dejando que el abdomen descienda de forma natural.',
    commonMistakes:
      'Elevar el pecho y los hombros al inhalar (respiración superficial clavicular).',
  },
  {
    id: 'cat-box-breathing',
    name: 'Respiración Cuadrada (Box Breathing 4-4-4-4)',
    category: 'breathing_mobility',
    defaultDifficulty: 'normal',
    mode: 'breath_box',
    animationType: 'breathing',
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
    step1Instruction:
      'Inhala lento por la nariz contando 4 segundos mientras expandes el diafragma sin prisa.',
    step2Instruction:
      'Sostén el aire suavemente 4 segundos manteniendo cuello y mandíbula completamente relajados.',
    step3Instruction:
      'Exhala continuo durante 4 segundos y descansa otros 4 segundos en vacío antes del nuevo ciclo.',
    commonMistakes:
      'Forzar demasiado aire o generar tensión en la garganta durante las pausas de 4 segundos.',
  },
  {
    id: 'cat-nadi-shodhana',
    name: 'Respiración Nasal Alterna (Nadi Shodhana)',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'breath_box',
    animationType: 'breathing',
    primaryMuscles: ['core'],
    secondaryMuscles: ['neck_jaw'],
    baseSets: 2,
    baseReps: '6 ciclos',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    contractSeconds: 4,
    relaxSeconds: 6,
    benefits:
      'Equilibra el sistema nervioso autónomo, despeja las fosas nasales y reduce ansiedad y presión mental.',
    activatedZonesSummary:
      'Diafragma, musculatura respiratoria nasal y relajación cervical.',
    techniqueTips:
      'Usa el pulgar derecho y el dedo anular para alternar suavemente cada fosa nasal sin presionar fuerte el tabique.',
    step1Instruction:
      'Siéntate con espalda erguida, tapa suavemente la fosa nasal derecha e inhala lento por la izquierda (4s).',
    step2Instruction:
      'Tapa ambas fosas 1-2 segundos, suelta la derecha y exhala despacio por la derecha (6s).',
    step3Instruction:
      'Inhala por la fosa derecha y alterna exhalando por la izquierda para completar un ciclo.',
    commonMistakes:
      'Encorvar el cuello hacia la mano o forzar una inhalación ruidosa.',
  },
  {
    id: 'cat-physiological-sigh',
    name: 'Suspiro Fisiológico (Doble Inhalación)',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'breath_box',
    animationType: 'breathing',
    primaryMuscles: ['core'],
    secondaryMuscles: ['pelvic_floor', 'neck_jaw'],
    baseSets: 2,
    baseReps: '5 suspiros',
    baseWeightKg: 0,
    baseRestSeconds: 30,
    contractSeconds: 3,
    relaxSeconds: 7,
    benefits:
      'Es la técnica más rápida avalada fisiológicamente para bajar pulsaciones y reducir estrés agudo en segundos.',
    activatedZonesSummary: 'Alvéolos pulmonares, diafragma y activación vagal.',
    techniqueTips:
      'Haz dos inhalaciones seguidas por la nariz (una profunda + otra cortita de remate) y exhala larguísimo por la boca.',
    step1Instruction:
      'Inhala profundo por la nariz llenando casi por completo los pulmones y haz una segunda micro-inhalación nasal arriba.',
    step2Instruction:
      'Exhala muy lento y continuo por la boca durante 6-8 segundos vaciando el aire sin prisa.',
    step3Instruction: 'Descansa 2 segundos con hombros caídos y repite 4 a 5 veces.',
    commonMistakes:
      'Exhalar demasiado rápido o encoger los hombros al tomar la segunda inhalación.',
  },
  {
    id: 'cat-hamstring-stretch',
    name: 'Estiramiento de Isquiotibiales',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'timed_hold',
    animationType: 'stretch_mobility',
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
    step1Instruction:
      'Apoya un talón adelante en superficie baja o colchoneta con la pierna estirada y espalda larga.',
    step2Instruction:
      'Exhala inclinando el pecho hacia adelante desde la cadera sin curvar la espalda.',
    step3Instruction:
      'Sostén la sensación de estiramiento moderado respirando tranquilo durante 30 segundos por lado.',
    commonMistakes:
      'Redondear la espalda para intentar tocar la punta del pie o rebotar bruscamente.',
  },
  {
    id: 'cat-shoulder-mobility',
    name: 'Movilidad de Hombros',
    category: 'breathing_mobility',
    defaultDifficulty: 'facil',
    mode: 'reps_weight',
    animationType: 'stretch_mobility',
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
    step1Instruction:
      'Sujeta una banda o palo con agarre amplio frente a los muslos, abdomen firme para no arquear.',
    step2Instruction:
      'Inhala elevando ambos brazos estirados por encima de la cabeza en un arco controlado.',
    step3Instruction:
      'Exhala llevando el agarre detrás de la espalda hasta donde sea cómodo y regresa por el mismo arco.',
    commonMistakes:
      'Flexionar un codo para compensar rigidez o arquear la zona lumbar al pasar por arriba.',
  },
  {
    id: 'cat-hip-opener',
    name: 'Apertura de Cadera 90/90',
    category: 'breathing_mobility',
    defaultDifficulty: 'normal',
    mode: 'timed_hold',
    animationType: 'stretch_mobility',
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
    step1Instruction:
      'Siéntate en el suelo con la pierna delantera doblada a 90° al frente y la trasera a 90° hacia el lado.',
    step2Instruction:
      'Alarga la columna e inclina ligeramente el pecho sobre la espinilla delantera mientras exhalas.',
    step3Instruction:
      'Mantén 30 segundos respirando profundo y cambia suavemente de lado rotando las rodillas.',
    commonMistakes:
      'Encorvar la espalda baja para acercar la cabeza o levantar en exceso la cadera trasera.',
  },
];
