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
        val dayBlueprints = buildDayBlueprints(goal, daysPerWeek.coerceIn(3, 5), equipment)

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
                    EquipmentType.MANCUERNAS -> if (cat.baseWeightKg > 40) 20.0 else cat.baseWeightKg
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
        if (goal == TrainingGoal.POSTURA_SALUD) {
            val day1 = Triple("Postura Cervical y Espalda Alta", "Día 1 · Corrección", listOf("cat-shoulder-mobility", "cat-chin-tucks", "cat-wall-angels", "cat-doorway-pec-stretch", "cat-thoracic-extension", "cat-diaphragmatic-breath"))
            val day2 = Triple("Suelo Pélvico y Core Profundo", "Día 2 · Kegel y Cadera", listOf("cat-hip-opener", "cat-kegel-fast", "cat-kegel-hold", "cat-glute-bridge-pelvic", "cat-plank", "cat-box-breathing"))
            val day3 = Triple("Movilidad Global y Antijoroba", "Día 3 · Movilidad", listOf("cat-shoulder-mobility", "cat-thoracic-extension", "cat-chin-tucks", "cat-mewing", "cat-hamstring-stretch", "cat-diaphragmatic-breath"))
            val day4 = Triple("Activación Pélvica y Postural", "Día 4 · Integración", listOf("cat-hip-opener", "cat-glute-bridge-pelvic", "cat-wall-angels", "cat-mewing", "cat-kegel-hold", "cat-box-breathing"))
            val day5 = Triple("Descarga Muscular y Respiración", "Día 5 · Recuperación", listOf("cat-doorway-pec-stretch", "cat-hamstring-stretch", "cat-chin-tucks", "cat-kegel-fast", "cat-diaphragmatic-breath"))
            return listOf(day1, day2, day3, day4, day5).take(days)
        }

        val pressMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-bench-press"
            EquipmentType.MANCUERNAS -> "cat-dumbbell-press"
            EquipmentType.SIN_EQUIPO -> "cat-pushups"
        }
        val pullMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-pullups"
            EquipmentType.MANCUERNAS -> "cat-dumbbell-row"
            EquipmentType.SIN_EQUIPO -> "cat-wall-angels"
        }
        val squatMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-squat"
            EquipmentType.MANCUERNAS -> "cat-lunges"
            EquipmentType.SIN_EQUIPO -> "cat-lunges"
        }
        val hingeMain = when (equipment) {
            EquipmentType.GIMNASIO -> "cat-deadlift"
            EquipmentType.MANCUERNAS -> "cat-glute-bridge-pelvic"
            EquipmentType.SIN_EQUIPO -> "cat-glute-bridge-pelvic"
        }

        return when (days) {
            3 -> listOf(
                Triple("Día 1 · Empuje (Pecho, Hombro, Core)", "Día 1 · Empuje", listOf("cat-shoulder-mobility", pressMain, "cat-pushups", "cat-doorway-pec-stretch", "cat-plank", "cat-box-breathing")),
                Triple("Día 2 · Tirón y Postura", "Día 2 · Tirón", listOf("cat-thoracic-extension", pullMain, "cat-dumbbell-row", "cat-wall-angels", "cat-chin-tucks", "cat-diaphragmatic-breath")),
                Triple("Día 3 · Piernas y Suelo Pélvico", "Día 3 · Piernas", listOf("cat-hip-opener", squatMain, hingeMain, "cat-hamstring-stretch", "cat-kegel-hold"))
            )
            4 -> listOf(
                Triple("Día 1 · Torso Empuje", "Día 1 · Torso A", listOf("cat-shoulder-mobility", pressMain, "cat-dumbbell-press", "cat-pushups", "cat-doorway-pec-stretch", "cat-plank")),
                Triple("Día 2 · Pierna Fuerza y Cadera", "Día 2 · Pierna A", listOf("cat-hip-opener", squatMain, "cat-lunges", "cat-glute-bridge-pelvic", "cat-hamstring-stretch")),
                Triple("Día 3 · Torso Tirón y Postura", "Día 3 · Torso B", listOf("cat-thoracic-extension", pullMain, "cat-dumbbell-row", "cat-wall-angels", "cat-chin-tucks", "cat-box-breathing")),
                Triple("Día 4 · Pierna Posterior y Kegel", "Día 4 · Pierna B", listOf("cat-hip-opener", hingeMain, squatMain, "cat-kegel-hold", "cat-plank", "cat-diaphragmatic-breath"))
            )
            else -> listOf(
                Triple("Día 1 · Empuje y Pecho", "Día 1 · Empuje", listOf("cat-shoulder-mobility", pressMain, "cat-dumbbell-press", "cat-pushups", "cat-doorway-pec-stretch")),
                Triple("Día 2 · Tirón y Espalda", "Día 2 · Tirón", listOf("cat-thoracic-extension", pullMain, "cat-dumbbell-row", "cat-wall-angels", "cat-chin-tucks")),
                Triple("Día 3 · Piernas y Glúteos", "Día 3 · Piernas", listOf("cat-hip-opener", squatMain, hingeMain, "cat-lunges", "cat-hamstring-stretch")),
                Triple("Día 4 · Torso Completo y Core", "Día 4 · Torso", listOf("cat-shoulder-mobility", pressMain, pullMain, "cat-plank", "cat-box-breathing")),
                Triple("Día 5 · Postura, Kegel y Movilidad", "Día 5 · Salud", listOf("cat-chin-tucks", "cat-mewing", "cat-glute-bridge-pelvic", "cat-kegel-hold", "cat-diaphragmatic-breath"))
            )
        }
    }
}
