import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  TRAINING_GOAL_META,
} from '../data/exerciseCatalog';
import {
  DifficultyLevel,
  EquipmentType,
  TrainingGoal,
} from '../types/gym';

interface OnboardingViewProps {
  onCompleteWithPlan: (
    goal: TrainingGoal,
    daysPerWeek: number,
    equipment: EquipmentType,
    difficulty: DifficultyLevel
  ) => void;
  onSkip: () => void;
}

const DAY_OPTIONS = [
  { days: 2, label: '2 días', desc: 'Full Body' },
  { days: 3, label: '3 días', desc: 'Empuje · Tirón · Pierna' },
  { days: 4, label: '4 días', desc: 'Torso / Pierna' },
  { days: 5, label: '5 días', desc: 'Semana completa' },
];

export function OnboardingView({
  onCompleteWithPlan,
  onSkip,
}: OnboardingViewProps) {
  const [goal, setGoal] = useState<TrainingGoal>('hipertrofia');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(3);
  const [equipment, setEquipment] = useState<EquipmentType>('gimnasio');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('normal');

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F4F6F8] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#C4F82A]">
              Bienvenido a GymTrack
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F6F8]">
              Configura tu plan ideal
            </h1>
            <p className="mt-2 text-sm text-[#A0AAB8]">
              Responde 4 preguntas rápidas para crear tus rutinas semanales al instante.
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#A0AAB8] hover:bg-white/[0.06] hover:text-[#F4F6F8] transition-colors min-h-[40px]"
          >
            Omitir
          </button>
        </div>

        {/* 1. Propósito principal */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#F4F6F8]">
            1. ¿Cuál es tu propósito principal?
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(Object.keys(TRAINING_GOAL_META) as TrainingGoal[]).map((key) => {
              const selected = goal === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGoal(key)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#C4F82A] bg-[#181E14]'
                      : 'border-white/[0.08] bg-[#141820] hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-bold ${
                        selected ? 'text-[#C4F82A]' : 'text-[#F4F6F8]'
                      }`}
                    >
                      {TRAINING_GOAL_META[key].label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A0AAB8]">
                      {TRAINING_GOAL_META[key].subtitle}
                    </p>
                  </div>
                  {selected && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C4F82A]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Días por semana */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#F4F6F8]">
            2. ¿Cuántos días a la semana quieres entrenar?
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {DAY_OPTIONS.map((opt) => {
              const selected = daysPerWeek === opt.days;
              return (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setDaysPerWeek(opt.days)}
                  className={`rounded-2xl border p-3.5 text-center transition-colors ${
                    selected
                      ? 'border-[#C4F82A] bg-[#C4F82A] text-[#0B0D10]'
                      : 'border-white/[0.08] bg-[#141820] text-[#F4F6F8] hover:border-white/20'
                  }`}
                >
                  <p className="text-sm font-bold">{opt.label}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      selected ? 'text-[#0B0D10]/80' : 'text-[#A0AAB8]'
                    }`}
                  >
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Lugar / equipamiento */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#F4F6F8]">
            3. ¿Dónde vas a entrenar?
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(Object.keys(EQUIPMENT_META) as EquipmentType[]).map((eq) => {
              const selected = equipment === eq;
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => setEquipment(eq)}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3.5 text-left transition-colors min-h-[52px] ${
                    selected
                      ? 'border-[#C4F82A] bg-[#181E14]'
                      : 'border-white/[0.08] bg-[#141820] hover:border-white/20'
                  }`}
                >
                  <span
                    className={`text-xs font-bold ${
                      selected ? 'text-[#C4F82A]' : 'text-[#F4F6F8]'
                    }`}
                  >
                    {EQUIPMENT_META[eq].label}
                  </span>
                  {selected && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C4F82A]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Nivel de experiencia */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#F4F6F8]">
            4. Nivel de experiencia
          </h2>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.08] bg-[#141820] p-1.5">
            {(['facil', 'normal', 'dificil'] as DifficultyLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`rounded-xl py-2.5 text-xs font-bold transition-colors min-h-[42px] ${
                  difficulty === lvl
                    ? 'bg-[#C4F82A] text-[#0B0D10]'
                    : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                }`}
              >
                {DIFFICULTY_META[lvl].label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#A0AAB8]">
            {DIFFICULTY_META[difficulty].description}
          </p>
        </section>

        {/* Acciones finales */}
        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() =>
              onCompleteWithPlan(goal, daysPerWeek, equipment, difficulty)
            }
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C4F82A] px-6 py-4 text-sm font-extrabold text-[#0B0D10] hover:bg-[#d2ff4d] active:scale-[0.99] transition-all min-h-[52px]"
          >
            <Sparkles className="h-4 w-4" />
            Crear mi rutina ({daysPerWeek} días)
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="block w-full rounded-xl py-2.5 text-center text-xs font-semibold text-[#A0AAB8] hover:text-[#F4F6F8] transition-colors"
          >
            Omitir y configurar manualmente
          </button>
        </div>
      </div>
    </div>
  );
}
