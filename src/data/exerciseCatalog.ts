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
    label: 'Hipertrofia',
    subtitle: 'Ganar masa muscular y volumen',
  },
  fuerza: {
    label: 'Fuerza',
    subtitle: 'Progresión de cargas máximas y básicos',
  },
  perdida_grasa: {
    label: 'Pérdida de grasa',
    subtitle: 'Alta densidad metabólica y gasto calórico',
  },
  postura_salud: {
    label: 'Postura y Salud',
    subtitle: 'Kegel, corrección de joroba/papada y respiración',
  },
};

export const EQUIPMENT_META: Record<EquipmentType, { label: string }> = {
  gimnasio: { label: 'Gimnasio completo' },
  mancuernas: { label: 'Solo mancuernas' },
  sin_equipo: { label: 'Sin equipo (en casa)' },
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
    id: 'cat-lunges',
    name: 'Zancadas / Sentadilla Búlgara',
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
      'Trabajo unilateral potente para equilibrar fuerza entre piernas, mejorar equilibrio y moldear glúteos y cuádriceps.',
    activatedZonesSummary:
      'Cuádriceps, glúteo mayor, glúteo medio estabilizador e isquiotibiales.',
    techniqueTips:
      'Mantén el torso ligeramente inclinado adelante y reparte el peso en el pie delantero sin que la rodilla colapse adentro.',
    step1Instruction:
      'Da un paso amplio adelante manteniendo la cadera cuadrada y la mirada al frente.',
    step2Instruction:
      'Inhala bajando la rodilla trasera hacia el suelo formando ~90° en ambas piernas.',
    step3Instruction:
      'Exhala empujando con el talón delantero para regresar firme a la posición inicial.',
    commonMistakes:
      'Dar un paso demasiado corto que carga la rodilla o perder el equilibrio lateral.',
  },

  // 2. Postura y Corrección (Joroba / Papada)
  {
    id: 'cat-wall-angels',
    name: 'Retracción Escapular en Pared',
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

  // 3. Suelo Pélvico (Kegel)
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

  // 4. Respiración y Movilidad / Elásticos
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
