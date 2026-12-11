import { useEffect, useState } from 'react';
import { AlertTriangle, Pause, Play } from 'lucide-react';
import { AnimationType, CatalogExercise } from '../types/gym';

interface Point2D {
  x: number;
  y: number;
}

interface StickPose {
  head: Point2D;
  neck: Point2D;
  shoulder: Point2D;
  elbow: Point2D;
  hand: Point2D;
  hip: Point2D;
  knee: Point2D;
  ankle: Point2D;
  foot: Point2D;
}

const VIEW_W = 320;
const VIEW_H = 180;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function lerpPose(a: StickPose, b: StickPose, t: number): StickPose {
  return {
    head: lerpPoint(a.head, b.head, t),
    neck: lerpPoint(a.neck, b.neck, t),
    shoulder: lerpPoint(a.shoulder, b.shoulder, t),
    elbow: lerpPoint(a.elbow, b.elbow, t),
    hand: lerpPoint(a.hand, b.hand, t),
    hip: lerpPoint(a.hip, b.hip, t),
    knee: lerpPoint(a.knee, b.knee, t),
    ankle: lerpPoint(a.ankle, b.ankle, t),
    foot: lerpPoint(a.foot, b.foot, t),
  };
}

function getPoses(type: AnimationType): [StickPose, StickPose] {
  switch (type) {
    case 'squat':
      return [
        {
          head: { x: 0.50, y: 0.16 },
          neck: { x: 0.50, y: 0.24 },
          shoulder: { x: 0.49, y: 0.28 },
          elbow: { x: 0.56, y: 0.40 },
          hand: { x: 0.64, y: 0.42 },
          hip: { x: 0.48, y: 0.50 },
          knee: { x: 0.52, y: 0.68 },
          ankle: { x: 0.50, y: 0.85 },
          foot: { x: 0.58, y: 0.86 },
        },
        {
          head: { x: 0.54, y: 0.34 },
          neck: { x: 0.51, y: 0.41 },
          shoulder: { x: 0.49, y: 0.45 },
          elbow: { x: 0.59, y: 0.50 },
          hand: { x: 0.70, y: 0.48 },
          hip: { x: 0.38, y: 0.65 },
          knee: { x: 0.59, y: 0.66 },
          ankle: { x: 0.51, y: 0.85 },
          foot: { x: 0.59, y: 0.86 },
        },
      ];
    case 'press':
      return [
        {
          head: { x: 0.24, y: 0.60 },
          neck: { x: 0.31, y: 0.62 },
          shoulder: { x: 0.36, y: 0.62 },
          elbow: { x: 0.36, y: 0.72 },
          hand: { x: 0.40, y: 0.54 },
          hip: { x: 0.60, y: 0.64 },
          knee: { x: 0.74, y: 0.67 },
          ankle: { x: 0.75, y: 0.85 },
          foot: { x: 0.81, y: 0.86 },
        },
        {
          head: { x: 0.24, y: 0.60 },
          neck: { x: 0.31, y: 0.62 },
          shoulder: { x: 0.36, y: 0.62 },
          elbow: { x: 0.38, y: 0.46 },
          hand: { x: 0.39, y: 0.28 },
          hip: { x: 0.60, y: 0.64 },
          knee: { x: 0.74, y: 0.67 },
          ankle: { x: 0.75, y: 0.85 },
          foot: { x: 0.81, y: 0.86 },
        },
      ];
    case 'hinge':
      return [
        {
          head: { x: 0.66, y: 0.42 },
          neck: { x: 0.60, y: 0.46 },
          shoulder: { x: 0.56, y: 0.49 },
          elbow: { x: 0.59, y: 0.64 },
          hand: { x: 0.61, y: 0.78 },
          hip: { x: 0.35, y: 0.55 },
          knee: { x: 0.52, y: 0.70 },
          ankle: { x: 0.51, y: 0.85 },
          foot: { x: 0.59, y: 0.86 },
        },
        {
          head: { x: 0.50, y: 0.16 },
          neck: { x: 0.50, y: 0.24 },
          shoulder: { x: 0.50, y: 0.28 },
          elbow: { x: 0.53, y: 0.42 },
          hand: { x: 0.55, y: 0.56 },
          hip: { x: 0.49, y: 0.51 },
          knee: { x: 0.51, y: 0.69 },
          ankle: { x: 0.50, y: 0.85 },
          foot: { x: 0.58, y: 0.86 },
        },
      ];
    case 'pull':
      return [
        {
          head: { x: 0.50, y: 0.34 },
          neck: { x: 0.50, y: 0.41 },
          shoulder: { x: 0.50, y: 0.45 },
          elbow: { x: 0.50, y: 0.28 },
          hand: { x: 0.50, y: 0.14 },
          hip: { x: 0.49, y: 0.64 },
          knee: { x: 0.51, y: 0.77 },
          ankle: { x: 0.48, y: 0.88 },
          foot: { x: 0.54, y: 0.89 },
        },
        {
          head: { x: 0.50, y: 0.14 },
          neck: { x: 0.50, y: 0.22 },
          shoulder: { x: 0.50, y: 0.26 },
          elbow: { x: 0.41, y: 0.32 },
          hand: { x: 0.50, y: 0.14 },
          hip: { x: 0.49, y: 0.47 },
          knee: { x: 0.51, y: 0.63 },
          ankle: { x: 0.48, y: 0.76 },
          foot: { x: 0.54, y: 0.77 },
        },
      ];
    case 'plank':
      return [
        {
          head: { x: 0.24, y: 0.54 },
          neck: { x: 0.30, y: 0.57 },
          shoulder: { x: 0.34, y: 0.59 },
          elbow: { x: 0.33, y: 0.78 },
          hand: { x: 0.23, y: 0.78 },
          hip: { x: 0.55, y: 0.62 },
          knee: { x: 0.70, y: 0.71 },
          ankle: { x: 0.82, y: 0.78 },
          foot: { x: 0.84, y: 0.85 },
        },
        {
          head: { x: 0.24, y: 0.52 },
          neck: { x: 0.30, y: 0.55 },
          shoulder: { x: 0.34, y: 0.57 },
          elbow: { x: 0.33, y: 0.78 },
          hand: { x: 0.23, y: 0.78 },
          hip: { x: 0.55, y: 0.58 },
          knee: { x: 0.70, y: 0.68 },
          ankle: { x: 0.82, y: 0.78 },
          foot: { x: 0.84, y: 0.85 },
        },
      ];
    case 'posture_retract':
      return [
        {
          head: { x: 0.59, y: 0.22 },
          neck: { x: 0.53, y: 0.28 },
          shoulder: { x: 0.52, y: 0.34 },
          elbow: { x: 0.55, y: 0.46 },
          hand: { x: 0.58, y: 0.56 },
          hip: { x: 0.48, y: 0.55 },
          knee: { x: 0.49, y: 0.71 },
          ankle: { x: 0.49, y: 0.85 },
          foot: { x: 0.56, y: 0.86 },
        },
        {
          head: { x: 0.48, y: 0.18 },
          neck: { x: 0.48, y: 0.25 },
          shoulder: { x: 0.47, y: 0.31 },
          elbow: { x: 0.43, y: 0.35 },
          hand: { x: 0.43, y: 0.21 },
          hip: { x: 0.48, y: 0.54 },
          knee: { x: 0.49, y: 0.70 },
          ankle: { x: 0.49, y: 0.85 },
          foot: { x: 0.56, y: 0.86 },
        },
      ];
    case 'kegel_pelvic':
      return [
        {
          head: { x: 0.22, y: 0.73 },
          neck: { x: 0.28, y: 0.76 },
          shoulder: { x: 0.33, y: 0.78 },
          elbow: { x: 0.41, y: 0.82 },
          hand: { x: 0.50, y: 0.83 },
          hip: { x: 0.56, y: 0.79 },
          knee: { x: 0.68, y: 0.58 },
          ankle: { x: 0.77, y: 0.84 },
          foot: { x: 0.83, y: 0.85 },
        },
        {
          head: { x: 0.22, y: 0.73 },
          neck: { x: 0.28, y: 0.76 },
          shoulder: { x: 0.33, y: 0.78 },
          elbow: { x: 0.41, y: 0.82 },
          hand: { x: 0.50, y: 0.83 },
          hip: { x: 0.56, y: 0.64 },
          knee: { x: 0.68, y: 0.56 },
          ankle: { x: 0.77, y: 0.84 },
          foot: { x: 0.83, y: 0.85 },
        },
      ];
    case 'breathing':
      return [
        {
          head: { x: 0.48, y: 0.22 },
          neck: { x: 0.48, y: 0.29 },
          shoulder: { x: 0.48, y: 0.34 },
          elbow: { x: 0.51, y: 0.45 },
          hand: { x: 0.55, y: 0.50 },
          hip: { x: 0.48, y: 0.62 },
          knee: { x: 0.62, y: 0.74 },
          ankle: { x: 0.53, y: 0.84 },
          foot: { x: 0.58, y: 0.85 },
        },
        {
          head: { x: 0.48, y: 0.20 },
          neck: { x: 0.48, y: 0.27 },
          shoulder: { x: 0.48, y: 0.32 },
          elbow: { x: 0.52, y: 0.44 },
          hand: { x: 0.58, y: 0.50 },
          hip: { x: 0.48, y: 0.62 },
          knee: { x: 0.62, y: 0.74 },
          ankle: { x: 0.53, y: 0.84 },
          foot: { x: 0.58, y: 0.85 },
        },
      ];
    case 'stretch_mobility':
    default:
      return [
        {
          head: { x: 0.48, y: 0.22 },
          neck: { x: 0.48, y: 0.29 },
          shoulder: { x: 0.48, y: 0.34 },
          elbow: { x: 0.55, y: 0.37 },
          hand: { x: 0.63, y: 0.38 },
          hip: { x: 0.47, y: 0.56 },
          knee: { x: 0.52, y: 0.72 },
          ankle: { x: 0.50, y: 0.85 },
          foot: { x: 0.58, y: 0.86 },
        },
        {
          head: { x: 0.60, y: 0.24 },
          neck: { x: 0.57, y: 0.30 },
          shoulder: { x: 0.55, y: 0.35 },
          elbow: { x: 0.44, y: 0.34 },
          hand: { x: 0.36, y: 0.32 },
          hip: { x: 0.46, y: 0.56 },
          knee: { x: 0.59, y: 0.71 },
          ankle: { x: 0.57, y: 0.85 },
          foot: { x: 0.64, y: 0.86 },
        },
      ];
  }
}

export function ExerciseStepAnimatorSvg({
  animationType,
}: {
  animationType: AnimationType;
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedStep, setSelectedStep] = useState<1 | 2>(1);
  const [t, setT] = useState(0);

  useEffect(() => {
    setIsPlaying(true);
    setSelectedStep(1);
    setT(0);
  }, [animationType]);

  useEffect(() => {
    if (!isPlaying) {
      setT(selectedStep === 1 ? 0 : 1);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const cycleMs = 3200;

    const frame = (now: number) => {
      const phase = ((now - start) % cycleMs) / cycleMs;
      const triangle = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * triangle);
      setT(eased);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, selectedStep]);

  const [startPose, endPose] = getPoses(animationType);
  const current = lerpPose(startPose, endPose, t);
  const px = (p: Point2D) => ({ x: p.x * VIEW_W, y: p.y * VIEW_H });

  const head = px(current.head);
  const neck = px(current.neck);
  const shoulder = px(current.shoulder);
  const elbow = px(current.elbow);
  const hand = px(current.hand);
  const hip = px(current.hip);
  const knee = px(current.knee);
  const ankle = px(current.ankle);
  const foot = px(current.foot);

  const accentColor = t >= 0.45 ? '#C4F82A' : '#FF7A2F';
  const stepLabel = t < 0.5 ? 'Paso 1 · Posición inicial' : 'Paso 2 · Ejecución';

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0E1217] p-3 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span
          className={`font-bold ${
            t < 0.5 ? 'text-[#A0AAB8]' : 'text-[#C4F82A]'
          }`}
        >
          {stepLabel}
        </span>
        <span className="text-[#A0AAB8]">
          {isPlaying ? 'Animación activa' : 'Vista manual'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-44 rounded-lg bg-[#0B0E13]"
        role="img"
        aria-label="Demostración animada paso a paso del ejercicio"
      >
        {/* Suelo */}
        <line
          x1={VIEW_W * 0.08}
          y1={VIEW_H * 0.87}
          x2={VIEW_W * 0.92}
          y2={VIEW_H * 0.87}
          stroke="#28303D"
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Aparatos / referencias según tipo */}
        {animationType === 'press' && (
          <g>
            <line
              x1={VIEW_W * 0.22}
              y1={VIEW_H * 0.67}
              x2={VIEW_W * 0.68}
              y2={VIEW_H * 0.67}
              stroke="#3E4859"
              strokeWidth={7}
              strokeLinecap="round"
            />
            <line
              x1={VIEW_W * 0.28}
              y1={VIEW_H * 0.67}
              x2={VIEW_W * 0.28}
              y2={VIEW_H * 0.87}
              stroke="#2A3240"
              strokeWidth={4}
            />
            <line
              x1={VIEW_W * 0.62}
              y1={VIEW_H * 0.67}
              x2={VIEW_W * 0.62}
              y2={VIEW_H * 0.87}
              stroke="#2A3240"
              strokeWidth={4}
            />
          </g>
        )}

        {animationType === 'pull' && (
          <line
            x1={VIEW_W * 0.30}
            y1={VIEW_H * 0.14}
            x2={VIEW_W * 0.70}
            y2={VIEW_H * 0.14}
            stroke="#FF7A2F"
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}

        {animationType === 'posture_retract' && (
          <line
            x1={VIEW_W * 0.42}
            y1={VIEW_H * 0.10}
            x2={VIEW_W * 0.42}
            y2={VIEW_H * 0.87}
            stroke="#3A4454"
            strokeWidth={3}
            strokeDasharray="7 6"
          />
        )}

        {animationType === 'breathing' && (
          <circle
            cx={shoulder.x + VIEW_W * 0.03}
            cy={(shoulder.y + hip.y) * 0.52}
            r={12 + 16 * t}
            fill="rgba(196, 248, 42, 0.18)"
            stroke="#C4F82A"
            strokeWidth={2.5}
          />
        )}

        {animationType === 'kegel_pelvic' && (
          <circle
            cx={hip.x}
            cy={hip.y}
            r={10 + 12 * t}
            fill={`rgba(196, 248, 42, ${0.22 + 0.28 * t})`}
            stroke="#C4F82A"
            strokeWidth={2.5}
          />
        )}

        {/* Pierna trasera de profundidad */}
        <line
          x1={hip.x - 4}
          y1={hip.y + 2}
          x2={knee.x - 6}
          y2={knee.y + 2}
          stroke="#4B5565"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <line
          x1={knee.x - 6}
          y1={knee.y + 2}
          x2={ankle.x - 6}
          y2={ankle.y + 2}
          stroke="#4B5565"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Pierna principal */}
        <line
          x1={hip.x}
          y1={hip.y}
          x2={knee.x}
          y2={knee.y}
          stroke="#E8EEF5"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <line
          x1={knee.x}
          y1={knee.y}
          x2={ankle.x}
          y2={ankle.y}
          stroke="#E8EEF5"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <line
          x1={ankle.x}
          y1={ankle.y}
          x2={foot.x}
          y2={foot.y}
          stroke="#E8EEF5"
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Torso y cuello */}
        <line
          x1={hip.x}
          y1={hip.y}
          x2={shoulder.x}
          y2={shoulder.y}
          stroke="#E8EEF5"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <line
          x1={shoulder.x}
          y1={shoulder.y}
          x2={neck.x}
          y2={neck.y}
          stroke="#E8EEF5"
          strokeWidth={7}
          strokeLinecap="round"
        />

        {/* Brazo */}
        <line
          x1={shoulder.x}
          y1={shoulder.y}
          x2={elbow.x}
          y2={elbow.y}
          stroke={accentColor}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <line
          x1={elbow.x}
          y1={elbow.y}
          x2={hand.x}
          y2={hand.y}
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Cabeza */}
        <circle
          cx={head.x}
          cy={head.y}
          r={VIEW_H * 0.065}
          fill="#E8EEF5"
          stroke="#0E1217"
          strokeWidth={2}
        />

        {/* Articulaciones */}
        {[shoulder, elbow, hip, knee, ankle].map((joint, idx) => (
          <circle
            key={idx}
            cx={joint.x}
            cy={joint.y}
            r={4.5}
            fill={accentColor}
          />
        ))}

        {/* Carga en ejercicios de peso */}
        {(animationType === 'squat' ||
          animationType === 'press' ||
          animationType === 'hinge') && (
          <circle cx={hand.x} cy={hand.y} r={7.5} fill="#C4F82A" />
        )}
      </svg>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C4F82A] px-3 py-2 text-xs font-bold text-[#0B0D10] hover:bg-[#d2ff4d] min-h-[36px]"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 fill-current" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Play
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setSelectedStep(1);
          }}
          className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors min-h-[36px] ${
            !isPlaying && selectedStep === 1
              ? 'border-[#C4F82A] bg-[#C4F82A]/10 text-[#C4F82A]'
              : 'border-white/[0.1] bg-[#141820] text-[#F4F6F8] hover:border-white/25'
          }`}
        >
          Paso 1
        </button>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setSelectedStep(2);
          }}
          className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors min-h-[36px] ${
            !isPlaying && selectedStep === 2
              ? 'border-[#C4F82A] bg-[#C4F82A]/10 text-[#C4F82A]'
              : 'border-white/[0.1] bg-[#141820] text-[#F4F6F8] hover:border-white/25'
          }`}
        >
          Paso 2
        </button>
      </div>
    </div>
  );
}

export function HowToStepByStepSection({
  exercise,
}: {
  exercise: CatalogExercise;
}) {
  const steps = [
    { num: 1, text: exercise.step1Instruction },
    { num: 2, text: exercise.step2Instruction },
    { num: 3, text: exercise.step3Instruction },
  ];

  return (
    <div className="space-y-3">
      <h3 className="font-display text-sm font-bold text-[#F4F6F8]">
        Cómo hacerlo (Paso a paso)
      </h3>

      <ExerciseStepAnimatorSvg animationType={exercise.animationType} />

      <ol className="space-y-2.5 text-xs leading-relaxed">
        {steps.map((step) => (
          <li key={step.num} className="flex items-start gap-2.5">
            <span className="shrink-0 rounded-md bg-[#C4F82A] px-2 py-0.5 text-[11px] font-bold text-[#0B0D10]">
              Paso {step.num}
            </span>
            <span className="text-[#E5E7EB]">{step.text}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-xl border border-[#FF7A2F]/45 bg-[#1D1510] p-3 text-xs">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-[#FF7A2F] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#FF7A2F]">Errores comunes a evitar</p>
            <p className="mt-0.5 text-[#E5E7EB] leading-relaxed">
              {exercise.commonMistakes}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
