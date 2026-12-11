package com.gymtrack.app.data.local

import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.EquipmentType
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.TrainingGoal
import com.gymtrack.app.data.model.WeightUnit
import kotlin.math.round

object PlanGenerator {

    private val catalogMap = CatalogSeedData.defaultCatalog.associateBy { it.id }

    fun generateWeeklyPlan(
        goal: TrainingGoal,
        daysPerWeek: Int,
        equipment: EquipmentType,
        difficulty: DifficultyLevel,
        unit: WeightUnit
    ): List<Pair<RoutineEntity, List<ExerciseEntity>>> {
        val dayBlueprints = buildDayBlueprints(goal, daysPerWeek.coerceIn(2, 5), equipment)

        return dayBlueprints.mapIndexed { dayIndex, (title, splitTag, exerciseIds) ->
            val routine = RoutineEntity(
                name = title,
                splitTag = "$splitTag · ${goal.label}",
                difficulty = difficulty,
                orderIndex = dayIndex
            )
            val exercises = exerciseIds.mapIndexed { exIdx, catId ->
                val cat = catalogMap[catId] ?: CatalogSeedData.defaultCatalog.first()
                val rawWeight = when (equipment) {
                    EquipmentType.SIN_EQUIPO -> 0.0
                    EquipmentType.MANCUERNAS -> if (cat.baseWeightKg > 35) 18.0 else cat.baseWeightKg
                    EquipmentType.GIMNASIO -> cat.baseWeightKg
                }
                val finalWeight = if (unit == WeightUnit.LB && rawWeight > 0) {
                    round(rawWeight * 2.20462)
                } else {
                    rawWeight
                }
                val goalAdjustedRest = when (goal) {
                    TrainingGoal.FUERZA -> (cat.adjustedRestSeconds(difficulty) + 30).coerceAtMost(180)
                    TrainingGoal.PERDIDA_GRASA -> (cat.adjustedRestSeconds(difficulty) - 15).coerceAtLeast(30)
                    else -> cat.adjustedRestSeconds(difficulty)
                }
                val goalReps = when (goal) {
                    TrainingGoal.FUERZA -> if (cat.baseWeightKg > 0) "5-6" else cat.adjustedReps(difficulty)
                    TrainingGoal.PERDIDA_GRASA -> if (cat.baseWeightKg > 0) "12-15" else cat.adjustedReps(difficulty)
                    else -> cat.adjustedReps(difficulty)
                }

                ExerciseEntity(
                    routineId = 0L,
                    name = cat.name,
                    targetSets = cat.adjustedSets(difficulty),
                    targetReps = goalReps,
                    targetWeight = finalWeight,
                    unit = unit,
                    restSeconds = goalAdjustedRest,
                    catalogId = cat.id,
                    orderIndex = exIdx
                )
            }
            routine to exercises
        }
    }

    private fun buildDayBlueprints(
        goal: TrainingGoal,
        days: Int,
        equipment: EquipmentType
    ): List<Triple<String, String, List<String>>> {
        if (goal == TrainingGoal.POSTURA_CORRECCION) {
            val allDays = listOf(
                Triple(
                    "Postura Cervical y Espalda Alta",
                    "Día 1 · Antijoroba",
                    listOf("cat-shoulder-mobility", "cat-wall-angels", "cat-chin-tucks", "cat-doorway-pec-stretch", "cat-face-pulls", "cat-submental-massage")
                ),
                Triple(
                    "Movilidad Dorsal y Mandibular",
                    "Día 2 · Columna y Cuello",
                    listOf("cat-cat-cow", "cat-thoracic-quadruped", "cat-thoracic-extension", "cat-mewing", "cat-jaw-resistance", "cat-diaphragmatic-breath")
                ),
                Triple(
                    "Estabilidad Escapular y Core",
                    "Día 3 · Corrección",
                    listOf("cat-wall-angels", "cat-band-chest-pullapart", "cat-bird-dog", "cat-dead-bug", "cat-chin-tucks", "cat-physiological-sigh")
                ),
                Triple(
                    "Cadena Posterior y Cuello",
                    "Día 4 · Alineación",
                    listOf("cat-cat-cow", "cat-superman", "cat-band-seated-row", "cat-doorway-pec-stretch", "cat-mewing", "cat-diaphragmatic-breath")
                ),
                Triple(
                    "Descarga Cervical y Movilidad",
                    "Día 5 · Recuperación",
                    listOf("cat-thoracic-quadruped", "cat-hamstring-stretch", "cat-chin-tucks", "cat-submental-massage", "cat-jaw-resistance", "cat-box-breathing")
                )
            )
            return allDays.take(days)
        }

        if (goal == TrainingGoal.PELVICO_RESPIRACION) {
            val allDays = listOf(
                Triple(
                    "Control Pélvico y Diafragma",
                    "Día 1 · Base Pélvica",
                    listOf("cat-diaphragmatic-breath", "cat-kegel-supine", "cat-kegel-fast", "cat-glute-bridge-pelvic", "cat-dead-bug", "cat-physiological-sigh")
                ),
                Triple(
                    "Resistencia Pélvica y Cadera",
                    "Día 2 · Cadera y Core",
                    listOf("cat-hip-opener", "cat-kegel-hold", "cat-kegel-seated", "cat-bird-dog", "cat-pelvic-happy-baby", "cat-nadi-shodhana")
                ),
                Triple(
                    "Integración Postural y Respiración",
                    "Día 3 · Equilibrio",
                    listOf("cat-box-breathing", "cat-glute-bridge-pelvic", "cat-kegel-seated", "cat-side-plank", "cat-pelvic-happy-baby", "cat-physiological-sigh")
                ),
                Triple(
                    "Fuerza Suave de Core y Pelvis",
                    "Día 4 · Estabilidad",
                    listOf("cat-diaphragmatic-breath", "cat-kegel-supine", "cat-kegel-fast", "cat-band-monster-walk", "cat-hip-opener", "cat-nadi-shodhana")
                ),
                Triple(
                    "Descarga Pélvica y Calma Neural",
                    "Día 5 · Relajación",
                    listOf("cat-pelvic-happy-baby", "cat-hamstring-stretch", "cat-kegel-hold", "cat-diaphragmatic-breath", "cat-physiological-sigh")
                )
            )
            return allDays.take(days)
        }

        val pressMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-bench-press"
            EquipmentType.MANCUERNAS -> "cat-incline-db-press"
            EquipmentType.SIN_EQUIPO -> "cat-pushups"
        }
        val pressSec = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-incline-db-press"
            EquipmentType.MANCUERNAS -> "cat-chest-flyes"
            EquipmentType.SIN_EQUIPO -> "cat-diamond-pushups"
        }
        val pullMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-lat-pulldown"
            EquipmentType.MANCUERNAS -> "cat-dumbbell-row"
            EquipmentType.SIN_EQUIPO -> "cat-wall-angels"
        }
        val pullSec = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-barbell-row"
            EquipmentType.MANCUERNAS -> "cat-band-seated-row"
            EquipmentType.SIN_EQUIPO -> "cat-superman"
        }
        val squatMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-squat"
            EquipmentType.MANCUERNAS -> "cat-bulgarian-squat"
            EquipmentType.SIN_EQUIPO -> "cat-lunges"
        }
        val hingeMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-romanian-deadlift"
            EquipmentType.MANCUERNAS -> "cat-hip-thrust"
            EquipmentType.SIN_EQUIPO -> "cat-glute-bridge-pelvic"
        }
        val armIso = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-hammer-curl"
            EquipmentType.MANCUERNAS -> "cat-band-triceps-ext"
            EquipmentType.SIN_EQUIPO -> "cat-bench-dips"
        }

        return when (days) {
            2 -> listOf(
                Triple(
                    "Día 1 · Full Body A (Empuje y Cuádriceps)",
                    "Día 1 · Full Body",
                    listOf("cat-shoulder-mobility", squatMain, pressMain, pullMain, "cat-lateral-raises", "cat-dead-bug")
                ),
                Triple(
                    "Día 2 · Full Body B (Posterior y Brazos)",
                    "Día 2 · Full Body",
                    listOf("cat-hip-opener", hingeMain, pressSec, pullSec, armIso, "cat-plank")
                )
            )
            3 -> listOf(
                Triple(
                    "Día 1 · Empuje (Pecho, Hombro, Tríceps)",
                    "Día 1 · Empuje",
                    listOf("cat-shoulder-mobility", pressMain, pressSec, "cat-lateral-raises", armIso, "cat-plank")
                ),
                Triple(
                    "Día 2 · Tirón (Espalda, Bíceps, Postura)",
                    "Día 2 · Tirón",
                    listOf("cat-cat-cow", pullMain, pullSec, "cat-face-pulls", "cat-hammer-curl", "cat-dead-bug")
                ),
                Triple(
                    "Día 3 · Piernas, Glúteos y Core",
                    "Día 3 · Piernas",
                    listOf("cat-hip-opener", squatMain, hingeMain, "cat-calf-raises", "cat-russian-twists", "cat-physiological-sigh")
                )
            )
            4 -> listOf(
                Triple(
                    "Día 1 · Torso Empuje",
                    "Día 1 · Torso A",
                    listOf("cat-shoulder-mobility", pressMain, pressSec, "cat-lateral-raises", "cat-bench-dips", "cat-dead-bug")
                ),
                Triple(
                    "Día 2 · Pierna Cuádriceps y Gemelos",
                    "Día 2 · Pierna A",
                    listOf("cat-hip-opener", squatMain, "cat-bulgarian-squat", "cat-calf-raises", "cat-leg-raises")
                ),
                Triple(
                    "Día 3 · Torso Tirón y Postura",
                    "Día 3 · Torso B",
                    listOf("cat-cat-cow", pullMain, pullSec, "cat-face-pulls", "cat-hammer-curl", "cat-side-plank")
                ),
                Triple(
                    "Día 4 · Pierna Posterior y Glúteos",
                    "Día 4 · Pierna B",
                    listOf("cat-hip-opener", hingeMain, "cat-hip-thrust", "cat-band-monster-walk", "cat-bird-dog", "cat-physiological-sigh")
                )
            )
            else -> listOf(
                Triple(
                    "Día 1 · Pecho y Core",
                    "Día 1 · Pecho",
                    listOf("cat-shoulder-mobility", pressMain, pressSec, "cat-pushups", "cat-dead-bug")
                ),
                Triple(
                    "Día 2 · Espalda y Postura",
                    "Día 2 · Espalda",
                    listOf("cat-cat-cow", pullMain, pullSec, "cat-face-pulls", "cat-superman")
                ),
                Triple(
                    "Día 3 · Piernas y Gemelos",
                    "Día 3 · Piernas",
                    listOf("cat-hip-opener", squatMain, hingeMain, "cat-bulgarian-squat", "cat-calf-raises")
                ),
                Triple(
                    "Día 4 · Hombros y Brazos",
                    "Día 4 · Hombros/Brazos",
                    listOf("cat-band-chest-pullapart", "cat-lateral-raises", "cat-hammer-curl", "cat-bench-dips", "cat-band-triceps-ext")
                ),
                Triple(
                    "Día 5 · Glúteos, Core y Salud",
                    "Día 5 · Full Core",
                    listOf("cat-hip-thrust", "cat-band-monster-walk", "cat-russian-twists", "cat-side-plank", "cat-physiological-sigh")
                )
            )
        }
    }
}
