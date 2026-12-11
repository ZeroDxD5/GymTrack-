package com.gymtrack.app.data.local

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.TypeConverter
import androidx.room.Update
import com.gymtrack.app.data.model.AnimationType
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.CompletedSetEntity
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.ExerciseCategory
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.ExerciseMaxWeightPoint
import com.gymtrack.app.data.model.ExerciseMode
import com.gymtrack.app.data.model.MuscleGroup
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.RoutineWithExercises
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.data.model.WorkoutSessionEntity
import com.gymtrack.app.data.model.WorkoutSessionWithSets
import kotlinx.coroutines.flow.Flow

class GymTrackConverters {
    @TypeConverter
    fun fromWeightUnit(unit: WeightUnit): String = unit.name

    @TypeConverter
    fun toWeightUnit(value: String): WeightUnit =
        runCatching { WeightUnit.valueOf(value) }.getOrDefault(WeightUnit.KG)

    @TypeConverter
    fun fromDifficulty(level: DifficultyLevel): String = level.name

    @TypeConverter
    fun toDifficulty(value: String): DifficultyLevel =
        runCatching { DifficultyLevel.valueOf(value) }.getOrDefault(DifficultyLevel.NORMAL)

    @TypeConverter
    fun fromCategory(category: ExerciseCategory): String = category.name

    @TypeConverter
    fun toCategory(value: String): ExerciseCategory =
        runCatching { ExerciseCategory.valueOf(value) }.getOrDefault(ExerciseCategory.STRENGTH)

    @TypeConverter
    fun fromMode(mode: ExerciseMode): String = mode.name

    @TypeConverter
    fun toMode(value: String): ExerciseMode =
        runCatching { ExerciseMode.valueOf(value) }.getOrDefault(ExerciseMode.REPS_WEIGHT)

    @TypeConverter
    fun fromAnimationType(type: AnimationType): String = type.name

    @TypeConverter
    fun toAnimationType(value: String): AnimationType =
        runCatching { AnimationType.valueOf(value) }.getOrDefault(AnimationType.SQUAT)

    @TypeConverter
    fun fromMuscleList(muscles: List<MuscleGroup>): String =
        muscles.joinToString(",") { it.name }

    @TypeConverter
    fun toMuscleList(raw: String): List<MuscleGroup> {
        if (raw.isBlank()) return emptyList()
        return raw.split(",").mapNotNull { token ->
            runCatching { MuscleGroup.valueOf(token.trim()) }.getOrNull()
        }
    }
}

@Dao
interface GymTrackDao {

    @Query("SELECT * FROM catalog_exercises ORDER BY category ASC, name ASC")
    fun observeCatalogExercises(): Flow<List<CatalogExerciseEntity>>

    @Query("SELECT COUNT(*) FROM catalog_exercises")
    suspend fun getCatalogCount(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCatalogExercises(items: List<CatalogExerciseEntity>)

    @Transaction
    @Query("SELECT * FROM routines ORDER BY orderIndex ASC, id ASC")
    fun observeRoutinesWithExercises(): Flow<List<RoutineWithExercises>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRoutine(routine: RoutineEntity): Long

    @Update
    suspend fun updateRoutine(routine: RoutineEntity)

    @Delete
    suspend fun deleteRoutine(routine: RoutineEntity)

    @Query("DELETE FROM routines")
    suspend fun clearAllRoutines()

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertExercise(exercise: ExerciseEntity): Long

    @Update
    suspend fun updateExercise(exercise: ExerciseEntity)

    @Delete
    suspend fun deleteExercise(exercise: ExerciseEntity)

    @Query("SELECT COUNT(*) FROM routines")
    suspend fun getRoutineCount(): Int

    @Transaction
    suspend fun saveGeneratedPlan(
        replaceExisting: Boolean,
        routinesWithExercises: List<Pair<RoutineEntity, List<ExerciseEntity>>>
    ) {
        if (replaceExisting) {
            clearAllRoutines()
        }
        routinesWithExercises.forEach { (routine, exercises) ->
            val routineId = insertRoutine(routine)
            exercises.forEachIndexed { idx, ex ->
                insertExercise(ex.copy(routineId = routineId, orderIndex = idx))
            }
        }
    }

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSession(session: WorkoutSessionEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCompletedSets(sets: List<CompletedSetEntity>)

    @Transaction
    suspend fun saveCompletedWorkout(
        session: WorkoutSessionEntity,
        sets: List<CompletedSetEntity>
    ): Long {
        val sessionId = insertSession(session)
        insertCompletedSets(sets.map { it.copy(sessionId = sessionId) })
        return sessionId
    }

    @Transaction
    @Query("SELECT * FROM workout_sessions ORDER BY finishedAt DESC")
    fun observeWorkoutHistory(): Flow<List<WorkoutSessionWithSets>>

    @Query("SELECT DISTINCT exerciseName FROM completed_sets ORDER BY exerciseName ASC")
    fun observeLoggedExerciseNames(): Flow<List<String>>

    @Query(
        """
        SELECT cs.exerciseName AS exerciseName,
               MAX(cs.actualWeight) AS maxWeight,
               cs.unit AS unit,
               ws.finishedAt AS recordedAt,
               ws.id AS sessionId
        FROM completed_sets cs
        INNER JOIN workout_sessions ws ON cs.sessionId = ws.id
        WHERE cs.exerciseName = :exerciseName
        GROUP BY ws.id
        ORDER BY ws.finishedAt ASC
        """
    )
    fun observeMaxWeightEvolution(exerciseName: String): Flow<List<ExerciseMaxWeightPoint>>
}
