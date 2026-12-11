export type WeightUnit = 'kg' | 'lb';

export interface Exercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  targetWeight: number;
  unit: WeightUnit;
  restSeconds: number;
}

export interface Routine {
  id: string;
  name: string;
  splitTag: string;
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
  sets: ActiveSetProgress[];
}

export interface ActiveWorkout {
  routineId: string;
  routineName: string;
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

export type AppTab = 'routines' | 'active' | 'history' | 'settings' | 'android';
