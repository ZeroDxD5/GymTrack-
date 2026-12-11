import { useMemo, useState } from 'react';
import { Award, Calendar, ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import { WeightUnit, WorkoutSession } from '../types/gym';

interface HistoryProgressViewProps {
  history: WorkoutSession[];
}

interface EvolutionPoint {
  sessionId: string;
  dateMs: number;
  dateLabel: string;
  maxWeight: number;
  unit: WeightUnit;
  volume: number;
}

export function HistoryProgressView({ history }: HistoryProgressViewProps) {
  const exerciseNames = useMemo(() => {
    const names = new Set<string>();
    history.forEach((session) => {
      session.sets.forEach((s) => names.add(s.exerciseName));
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [history]);

  const [selectedExercise, setSelectedExercise] = useState<string>(
    exerciseNames[0] ?? ''
  );
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(
    history[0]?.id ?? null
  );

  const activeExercise =
    selectedExercise && exerciseNames.includes(selectedExercise)
      ? selectedExercise
      : exerciseNames[0] ?? '';

  const evolutionPoints: EvolutionPoint[] = useMemo(() => {
    if (!activeExercise) return [];
    const ordered = [...history].sort((a, b) => a.finishedAt - b.finishedAt);
    const points: EvolutionPoint[] = [];

    ordered.forEach((session) => {
      const matching = session.sets.filter((s) => s.exerciseName === activeExercise);
      if (matching.length > 0) {
        const maxWeight = Math.max(...matching.map((m) => m.actualWeight));
        const volume = matching.reduce((acc, m) => acc + m.actualWeight * m.actualReps, 0);
        const dateLabel = new Intl.DateTimeFormat('es-ES', {
          day: '2-digit',
          month: 'short',
        }).format(new Date(session.finishedAt));

        points.push({
          sessionId: session.id,
          dateMs: session.finishedAt,
          dateLabel,
          maxWeight,
          unit: matching[0].unit,
          volume,
        });
      }
    });

    return points;
  }, [history, activeExercise]);

  const prPoint = useMemo(() => {
    if (evolutionPoints.length === 0) return null;
    return evolutionPoints.reduce((best, curr) =>
      curr.maxWeight >= best.maxWeight ? curr : best
    );
  }, [evolutionPoints]);

  const deltaWeight =
    evolutionPoints.length >= 2
      ? evolutionPoints[evolutionPoints.length - 1].maxWeight -
        evolutionPoints[0].maxWeight
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F6F8]">
          Historial y Progreso
        </h1>
        <p className="mt-1 text-sm text-[#A0AAB8]">
          Consulta cada entrenamiento finalizado y analiza la evolución de peso máximo por ejercicio.
        </p>
      </div>

      {/* Gráfica de evolución de peso máximo */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#141820] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
              Evolución de Peso Máximo
            </h2>
            <p className="text-xs text-[#A0AAB8]">
              Selecciona un ejercicio para ver tu progresión de carga máxima por sesión.
            </p>
          </div>

          {prPoint && (
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs text-[#A0AAB8]">Récord Personal (PR)</p>
                <p className="flex items-center gap-1.5 font-mono text-xl font-bold text-[#C4F82A] tabular-nums">
                  <Award className="h-4 w-4" />
                  {prPoint.maxWeight} {prPoint.unit}
                </p>
              </div>
              {evolutionPoints.length >= 2 && (
                <div>
                  <p className="text-xs text-[#A0AAB8]">Progreso acumulado</p>
                  <p
                    className={`flex items-center gap-1 font-mono text-xl font-bold tabular-nums ${
                      deltaWeight >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4" />
                    {deltaWeight >= 0 ? `+${deltaWeight}` : deltaWeight} {prPoint.unit}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {exerciseNames.length === 0 ? (
          <p className="mt-6 text-sm text-[#A0AAB8]">
            Aún no hay series registradas para graficar. Completa un entrenamiento para ver tu curva de fuerza.
          </p>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {exerciseNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedExercise(name)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap ${
                    activeExercise === name
                      ? 'bg-[#C4F82A] text-[#0B0D10]'
                      : 'border border-white/[0.08] bg-[#1A1F29] text-[#A0AAB8] hover:text-[#F4F6F8]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="mt-6">
              <EvolutionChart points={evolutionPoints} />
            </div>
          </>
        )}
      </section>

      {/* Lista de sesiones guardadas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F4F6F8]">
            Sesiones Finalizadas ({history.length})
          </h2>
        </div>

        {history.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#141820] p-8 text-center text-sm text-[#A0AAB8]">
            Todavía no hay sesiones guardadas en tu historial.
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((session) => {
              const isExpanded = expandedSessionId === session.id;
              const dateStr = new Intl.DateTimeFormat('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(session.finishedAt));

              const mins = Math.max(1, Math.round(session.durationSeconds / 60));

              const grouped = session.sets.reduce<
                Record<string, WorkoutSession['sets']>
              >((acc, s) => {
                if (!acc[s.exerciseName]) acc[s.exerciseName] = [];
                acc[s.exerciseName].push(s);
                return acc;
              }, {});

              return (
                <article
                  key={session.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#141820] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSessionId(isExpanded ? null : session.id)
                    }
                    className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#F4F6F8] truncate">
                        {session.routineName}
                      </h3>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A0AAB8] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {dateStr}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{mins} min</span>
                        <span aria-hidden="true">·</span>
                        <span>{session.completedSetsCount} series</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#C4F82A] font-semibold">
                          {Math.round(session.totalVolumeKg)} kg volumen
                        </span>
                      </p>
                    </div>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1A1F29] text-[#A0AAB8] shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/[0.06] bg-[#10131A] px-5 py-4 space-y-4">
                      {Object.entries(grouped).map(([exName, sets]) => {
                        const best = Math.max(...sets.map((s) => s.actualWeight));
                        return (
                          <div key={exName}>
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold text-[#F4F6F8]">
                                {exName}
                              </p>
                              <p className="text-xs font-mono font-semibold text-[#C4F82A] tabular-nums">
                                Máx {best} {sets[0].unit}
                              </p>
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {sets.map((s) => (
                                <div
                                  key={`${exName}-${s.setNumber}`}
                                  className="rounded-xl border border-white/[0.06] bg-[#161B23] px-3 py-2 text-xs tabular-nums"
                                >
                                  <span className="text-[#A0AAB8]">S{s.setNumber}: </span>
                                  <span className="font-mono font-bold text-[#F4F6F8]">
                                    {s.actualWeight} {s.unit}
                                  </span>
                                  <span className="text-[#A0AAB8]"> × {s.actualReps}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function EvolutionChart({ points }: { points: EvolutionPoint[] }) {
  if (points.length === 0) return null;

  const width = 680;
  const height = 220;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 34;

  const minRaw = Math.min(...points.map((p) => p.maxWeight));
  const maxRaw = Math.max(...points.map((p) => p.maxWeight));
  const minVal = Math.max(0, Math.floor(minRaw - Math.max(5, (maxRaw - minRaw) * 0.2)));
  const maxVal = Math.ceil(maxRaw + Math.max(5, (maxRaw - minRaw) * 0.2));
  const range = Math.max(1, maxVal - minVal);

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const coords = points.map((pt, i) => {
    const x =
      points.length === 1
        ? padLeft + innerW / 2
        : padLeft + (i / (points.length - 1)) * innerW;
    const y = padTop + innerH - ((pt.maxWeight - minVal) / range) * innerH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + innerH} L ${coords[0].x} ${padTop + innerH} Z`
      : '';

  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[440px] h-56"
        role="img"
        aria-label="Gráfica de evolución de peso máximo"
      >
        <defs>
          <linearGradient id="gymVoltGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4F82A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#C4F82A" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = padTop + innerH - ((tick - minVal) / range) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#A0AAB8] text-[11px] font-mono"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#gymVoltGradient)" />}

        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#C4F82A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c) => (
          <g key={c.sessionId}>
            <circle cx={c.x} cy={c.y} r="6" fill="#C4F82A" />
            <circle cx={c.x} cy={c.y} r="3" fill="#0B0D10" />
            <text
              x={c.x}
              y={c.y - 12}
              textAnchor="middle"
              className="fill-[#F4F6F8] text-[11px] font-mono font-bold"
            >
              {c.maxWeight}
            </text>
            <text
              x={c.x}
              y={height - 10}
              textAnchor="middle"
              className="fill-[#A0AAB8] text-[11px]"
            >
              {c.dateLabel}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
