package com.gymtrack.app.data.model

import androidx.room.Embedded
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey
import androidx.room.Relation

enum class WeightUnit(val label: String) {
    KG("kg"),
    LB("lb")
}

enum class DifficultyLevel(
    val label: String,
    val suggestedSets: Int,
    val description: String
) {
    FACIL("Fácil", 2, "2 series · volumen suave · descanso amplio"),
    NORMAL("Normal", 3, "3-4 series · intensidad equilibrada"),
    DIFICIL("Difícil", 5, "4-5 series · alta intensidad · descanso corto")
}

enum class ExerciseCategory(val label: String) {
    STRENGTH("Fuerza y Gimnasio"),
    POSTURE("Postura y Corrección"),
    PELVIC_FLOOR("Suelo Pélvico (Kegel)"),
    BREATHING_MOBILITY("Respiración y Movilidad"),
    BANDS("Elásticos y Bandas")
}

enum class MuscleGroup(val label: String) {
    CHEST("Pectorales"),
    BACK("Espalda y Dorsales"),
    SHOULDERS("Hombros"),
    BICEPS("Bíceps"),
    TRICEPS("Tríceps"),
    CORE("Core y Diafragma"),
    QUADS("Cuádriceps"),
    HAMSTRINGS("Isquiotibiales"),
    GLUTES("Glúteos"),
    CALVES("Gemelos"),
    NECK_JAW("Cuello y Submentoniana"),
    PELVIC_FLOOR("Suelo Pélvico"),
    HIPS_FLEXORS("Cadera")
}

enum class ExerciseMode {
    REPS_WEIGHT,
    TIMED_HOLD,
    KEGEL_CYCLE,
    BREATH_BOX
}

enum class AnimationType {
    SQUAT,
    PRESS,
    HINGE,
    PULL,
    PLANK,
    POSTURE_RETRACT,
    KEGEL_PELVIC,
    BREATHING,
    STRETCH_MOBILITY
}

enum class TrainingGoal(val label: String, val subtitle: String) {
    HIPERTROFIA("Ganar masa muscular", "Hipertrofia, volumen y desarrollo muscular"),
    PERDIDA_GRASA("Bajar de peso / Tonificar", "Mayor gasto calórico y resistencia metabólica"),
    FUERZA("Fuerza y rendimiento", "Progresión de cargas máximas y levantamientos base"),
    POSTURA_CORRECCION("Corregir postura (Joroba / Papada)", "Alineación cervical, escapular y espalda alta"),
    PELVICO_RESPIRACION("Salud pélvica y Respiración", "Kegel funcional, descarga pélvica y control del estrés")
}

enum class EquipmentType(val label: String) {
    GIMNASIO("Gimnasio completo"),
    MANCUERNAS("En casa con mancuernas/elásticos"),
    SIN_EQUIPO("En casa sin equipo")
}

@Entity(tableName = "catalog_exercises")
data class CatalogExerciseEntity(
    @PrimaryKey
    val id: String,
    val name: String,
    val category: ExerciseCategory,
    val defaultDifficulty: DifficultyLevel,
    val mode: ExerciseMode = ExerciseMode.REPS_WEIGHT,
    val animationType: AnimationType = AnimationType.SQUAT,
    val primaryMuscles: List<MuscleGroup>,
    val secondaryMuscles: List<MuscleGroup> = emptyList(),
    val baseSets: Int,
    val baseReps: String,
    val baseWeightKg: Double,
    val baseRestSeconds: Int,
    val contractSeconds: Int = 0,
    val relaxSeconds: Int = 0,
    val benefits: String,
    val activatedZonesSummary: String,
    val techniqueTips: String,
    val step1Instruction: String,
    val step2Instruction: String,
    val step3Instruction: String,
    val commonMistakes: String
) {
    fun adjustedSets(level: DifficultyLevel): Int = when (level) {
        DifficultyLevel.FACIL -> maxOf(2, baseSets - 1)
        DifficultyLevel.NORMAL -> baseSets
        DifficultyLevel.DIFICIL -> minOf(6, baseSets + 1)
    }

    fun adjustedReps(level: DifficultyLevel): String {
        return when (mode) {
            ExerciseMode.KEGEL_CYCLE -> when (level) {
                DifficultyLevel.FACIL -> "${maxOf(5, contractSeconds - 2)}s / ${relaxSeconds + 2}s"
                DifficultyLevel.NORMAL -> "${contractSeconds}s / ${relaxSeconds}s"
                DifficultyLevel.DIFICIL -> "${contractSeconds + 3}s / ${maxOf(2, relaxSeconds - 1)}s"
            }
            ExerciseMode.BREATH_BOX -> when (level) {
                DifficultyLevel.FACIL -> "4 ciclos (4-4-4-4)"
                DifficultyLevel.NORMAL -> "6 ciclos (4-4-4-4)"
                DifficultyLevel.DIFICIL -> "10 ciclos (5-5-5-5)"
            }
            ExerciseMode.TIMED_HOLD -> when (level) {
                DifficultyLevel.FACIL -> "20-30s"
                DifficultyLevel.NORMAL -> baseReps
                DifficultyLevel.DIFICIL -> "45-60s"
            }
            ExerciseMode.REPS_WEIGHT -> when (level) {
                DifficultyLevel.FACIL -> "6-8"
                DifficultyLevel.NORMAL -> baseReps
                DifficultyLevel.DIFICIL -> "12-15"
            }
        }
    }

    fun adjustedRestSeconds(level: DifficultyLevel): Int = when (level) {
        DifficultyLevel.FACIL -> (baseRestSeconds + 30).coerceAtMost(180)
        DifficultyLevel.NORMAL -> baseRestSeconds
        DifficultyLevel.DIFICIL -> (baseRestSeconds - 20).coerceAtLeast(30)
    }
}

@Entity(tableName = "routines")
data class RoutineEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val splitTag: String,
    val difficulty: DifficultyLevel = DifficultyLevel.NORMAL,
    val orderIndex: Int = 0,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(
    tableName = "exercises",
    foreignKeys = [
        ForeignKey(
            entity = RoutineEntity::class,
            parentColumns = ["id"],
            childColumns = ["routineId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("routineId")]
)
data class ExerciseEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val routineId: Long,
    val name: String,
    val targetSets: Int,
    val targetReps: String,
    val targetWeight: Double,
    val unit: WeightUnit = WeightUnit.KG,
    val restSeconds: Int = 90,
    val catalogId: String? = null,
    val orderIndex: Int = 0
)

data class RoutineWithExercises(
    @Embedded val routine: RoutineEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "routineId"
    )
    val exercises: List<ExerciseEntity>
)

@Entity(tableName = "workout_sessions")
data class WorkoutSessionEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val routineId: Long?,
    val routineName: String,
    val startedAt: Long,
    val finishedAt: Long,
    val durationSeconds: Long,
    val totalVolumeKg: Double,
    val completedSetsCount: Int
)

@Entity(
    tableName = "completed_sets",
    foreignKeys = [
        ForeignKey(
            entity = WorkoutSessionEntity::class,
            parentColumns = ["id"],
            childColumns = ["sessionId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("sessionId"), Index("exerciseName")]
)
data class CompletedSetEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val sessionId: Long,
    val exerciseName: String,
    val setNumber: Int,
    val actualWeight: Double,
    val actualReps: Int,
    val unit: WeightUnit = WeightUnit.KG,
    val completedAt: Long = System.currentTimeMillis()
)

data class WorkoutSessionWithSets(
    @Embedded val session: WorkoutSessionEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "sessionId"
    )
    val sets: List<CompletedSetEntity>
)

data class ExerciseMaxWeightPoint(
    val exerciseName: String,
    val maxWeight: Double,
    val unit: WeightUnit,
    val recordedAt: Long,
    val sessionId: Long
)
