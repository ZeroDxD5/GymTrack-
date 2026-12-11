export type WeightUnit = 'kg' | 'lb';

export type DifficultyLevel = 'facil' | 'normal' | 'dificil';

export type ExerciseCategory =
  | 'strength'
  | 'posture'
  | 'pelvic_floor'
  | 'breathing_mobility'
  | 'bands';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'neck_jaw'
  | 'pelvic_floor'
  | 'hips_flexors';

export type ExerciseMode =
  | 'reps_weight'
  | 'timed_hold'
  | 'kegel_cycle'
  | 'breath_box';

export type AnimationType =
  | 'squat'
  | 'press'
  | 'hinge'
  | 'pull'
  | 'plank'
  | 'posture_retract'
  | 'kegel_pelvic'
  | 'breathing'
  | 'stretch_mobility';

export type TrainingGoal =
  | 'hipertrofia'
  | 'perdida_grasa'
  | 'fuerza'
  | 'postura_correccion'
  | 'pelvico_respiracion';

export type EquipmentType =
  | 'gimnasio'
  | 'mancuernas'
  | 'sin_equipo';

export interface CatalogExercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  defaultDifficulty: DifficultyLevel;
  mode: ExerciseMode;
  animationType: AnimationType;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  baseSets: number;
  baseReps: string;
  baseWeightKg: number;
  baseRestSeconds: number;
  contractSeconds?: number;
  relaxSeconds?: number;
  benefits: string;
  activatedZonesSummary: string;
  techniqueTips: string;
  step1Instruction: string;
  step2Instruction: string;
  step3Instruction: string;
  commonMistakes: string;
}

export interface Exercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  targetWeight: number;
  unit: WeightUnit;
  restSeconds: number;
  catalogId?: string;
}

export interface Routine {
  id: string;
  name: string;
  splitTag: string;
  difficulty?: DifficultyLevel;
  exercises: Exercise[];
  createdAt: number;
}

export interface ActiveSetProgress {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface ActiveExerciseState {
  exerciseId: string;
  name: string;
  targetReps: string;
  unit: WeightUnit;
  restSeconds: number;
  catalogId?: string;
  mode?: ExerciseMode;
  contractSeconds?: number;
  relaxSeconds?: number;
  sets: ActiveSetProgress[];
}

export interface ActiveWorkout {
  routineId: string;
  routineName: string;
  difficulty?: DifficultyLevel;
  startedAt: number;
  restEndTime: number | null;
  restTotalSeconds: number;
  exercises: ActiveExerciseState[];
}

export interface CompletedSetRecord {
  exerciseName: string;
  setNumber: number;
  actualWeight: number;
  actualReps: number;
  unit: WeightUnit;
}

export interface WorkoutSession {
  id: string;
  routineId: string;
  routineName: string;
  startedAt: number;
  finishedAt: number;
  durationSeconds: number;
  totalVolumeKg: number;
  completedSetsCount: number;
  sets: CompletedSetRecord[];
}

export interface UserSettings {
  defaultUnit: WeightUnit;
  defaultRestSeconds: number;
  soundAlertEnabled: boolean;
  vibrationAlertEnabled: boolean;
  appVersionName: string;
  appVersionCode: number;
  releaseUrlPreview: string;
}

export type AppTab = 'routines' | 'catalog' | 'active' | 'history' | 'settings' | 'android';
