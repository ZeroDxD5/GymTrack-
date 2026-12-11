import { MUSCLE_LABELS } from '../data/exerciseCatalog';
import { MuscleGroup } from '../types/gym';

interface MuscleMapSvgProps {
  primaryMuscles: MuscleGroup[];
  secondaryMuscles?: MuscleGroup[];
}

export function MuscleMapSvg({
  primaryMuscles,
  secondaryMuscles = [],
}: MuscleMapSvgProps) {
  const primarySet = new Set(primaryMuscles);
  const secondarySet = new Set(secondaryMuscles);

  const fillFor = (group: MuscleGroup) => {
    if (primarySet.has(group)) return '#C4F82A';
    if (secondarySet.has(group)) return '#FF7A2F';
    return '#242B37';
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0F1319] p-4">
      <div className="grid grid-cols-2 gap-4 items-center">
        {/* Vista Frontal */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-semibold text-[#A0AAB8] mb-2">
            Vista Frontal
          </span>
          <svg
            viewBox="0 0 140 240"
            className="h-52 w-32"
            role="img"
            aria-label="Mapa muscular vista frontal"
          >
            {/* Cabeza */}
            <circle cx="70" cy="20" r="14" fill="#1D232E" stroke="#3A4354" strokeWidth="1.5" />
            {/* Cuello / Submentoniana */}
            <rect x="62" y="34" width="16" height="12" rx="4" fill={fillFor('neck_jaw')} />
            {/* Torso base */}
            <rect x="44" y="47" width="52" height="72" rx="12" fill="#1D232E" />
            {/* Hombros */}
            <ellipse cx="38" cy="56" rx="9" ry="11" fill={fillFor('shoulders')} />
            <ellipse cx="102" cy="56" rx="9" ry="11" fill={fillFor('shoulders')} />
            {/* Pectorales */}
            <rect x="47" y="51" width="21" height="19" rx="6" fill={fillFor('chest')} />
            <rect x="72" y="51" width="21" height="19" rx="6" fill={fillFor('chest')} />
            {/* Bíceps */}
            <rect x="29" y="68" width="12" height="28" rx="6" fill={fillFor('biceps')} />
            <rect x="99" y="68" width="12" height="28" rx="6" fill={fillFor('biceps')} />
            {/* Antebrazos */}
            <rect x="27" y="98" width="10" height="28" rx="5" fill="#1D232E" />
            <rect x="103" y="98" width="10" height="28" rx="5" fill="#1D232E" />
            {/* Core / Diafragma */}
            <rect x="53" y="74" width="34" height="33" rx="6" fill={fillFor('core')} />
            {/* Cadera */}
            <rect x="44" y="109" width="14" height="13" rx="4" fill={fillFor('hips_flexors')} />
            <rect x="82" y="109" width="14" height="13" rx="4" fill={fillFor('hips_flexors')} />
            {/* Suelo Pélvico */}
            <ellipse cx="70" cy="117" rx="11" ry="6" fill={fillFor('pelvic_floor')} />
            {/* Cuádriceps */}
            <rect x="45" y="126" width="20" height="48" rx="9" fill={fillFor('quads')} />
            <rect x="75" y="126" width="20" height="48" rx="9" fill={fillFor('quads')} />
            {/* Pantorrillas */}
            <rect x="48" y="178" width="15" height="44" rx="7" fill={fillFor('calves')} />
            <rect x="77" y="178" width="15" height="44" rx="7" fill={fillFor('calves')} />
          </svg>
        </div>

        {/* Vista Trasera */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-semibold text-[#A0AAB8] mb-2">
            Vista Trasera
          </span>
          <svg
            viewBox="0 0 140 240"
            className="h-52 w-32"
            role="img"
            aria-label="Mapa muscular vista trasera"
          >
            {/* Cabeza trasera */}
            <circle cx="70" cy="20" r="14" fill="#1D232E" stroke="#3A4354" strokeWidth="1.5" />
            {/* Cervical */}
            <rect x="63" y="34" width="14" height="12" rx="4" fill={fillFor('neck_jaw')} />
            {/* Hombros posteriores */}
            <ellipse cx="38" cy="56" rx="9" ry="11" fill={fillFor('shoulders')} />
            <ellipse cx="102" cy="56" rx="9" ry="11" fill={fillFor('shoulders')} />
            {/* Espalda alta y dorsales */}
            <rect x="45" y="48" width="50" height="43" rx="9" fill={fillFor('back')} />
            {/* Zona lumbar */}
            <rect x="54" y="93" width="32" height="14" rx="5" fill={fillFor('core')} />
            {/* Tríceps */}
            <rect x="29" y="68" width="12" height="28" rx="6" fill={fillFor('triceps')} />
            <rect x="99" y="68" width="12" height="28" rx="6" fill={fillFor('triceps')} />
            {/* Antebrazos */}
            <rect x="27" y="98" width="10" height="28" rx="5" fill="#1D232E" />
            <rect x="103" y="98" width="10" height="28" rx="5" fill="#1D232E" />
            {/* Glúteos */}
            <rect x="45" y="109" width="23" height="22" rx="9" fill={fillFor('glutes')} />
            <rect x="72" y="109" width="23" height="22" rx="9" fill={fillFor('glutes')} />
            {/* Isquiotibiales */}
            <rect x="46" y="134" width="19" height="40" rx="8" fill={fillFor('hamstrings')} />
            <rect x="75" y="134" width="19" height="40" rx="8" fill={fillFor('hamstrings')} />
            {/* Gemelos */}
            <rect x="48" y="178" width="15" height="44" rx="7" fill={fillFor('calves')} />
            <rect x="77" y="178" width="15" height="44" rx="7" fill={fillFor('calves')} />
          </svg>
        </div>
      </div>

      {/* Leyenda y músculos activos */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 border-t border-white/[0.06] pt-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#A0AAB8]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C4F82A]" />
          Principal
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#A0AAB8]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A2F]" />
          Secundario
        </span>
      </div>

      {(primaryMuscles.length > 0 || secondaryMuscles.length > 0) && (
        <p className="mt-2 text-center text-xs leading-relaxed">
          {primaryMuscles.map((m, idx) => (
            <span key={m} className="font-semibold text-[#C4F82A]">
              {idx > 0 ? ' · ' : ''}
              {MUSCLE_LABELS[m]}
            </span>
          ))}
          {secondaryMuscles.length > 0 && primaryMuscles.length > 0 && (
            <span className="text-[#A0AAB8]"> · </span>
          )}
          {secondaryMuscles.map((m, idx) => (
            <span key={m} className="text-[#FF7A2F]">
              {idx > 0 ? ' · ' : ''}
              {MUSCLE_LABELS[m]}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
