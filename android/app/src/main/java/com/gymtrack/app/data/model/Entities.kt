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

@Entity(tableName = "routines")
data class RoutineEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val splitTag: String,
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
