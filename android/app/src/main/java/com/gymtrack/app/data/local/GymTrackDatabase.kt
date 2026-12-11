package com.gymtrack.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import androidx.sqlite.db.SupportSQLiteDatabase
import com.gymtrack.app.data.model.CompletedSetEntity
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.data.model.WorkoutSessionEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        RoutineEntity::class,
        ExerciseEntity::class,
        WorkoutSessionEntity::class,
        CompletedSetEntity::class
    ],
    version = 1,
    exportSchema = false
)
@TypeConverters(GymTrackConverters::class)
abstract class GymTrackDatabase : RoomDatabase() {
    abstract fun dao(): GymTrackDao

    companion object {
        @Volatile
        private var INSTANCE: GymTrackDatabase? = null

        fun getInstance(context: Context): GymTrackDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    GymTrackDatabase::class.java,
                    "gymtrack_database.db"
                )
                    .addCallback(SeedCallback(context.applicationContext))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class SeedCallback(private val appContext: Context) : Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            CoroutineScope(Dispatchers.IO).launch {
                val dao = getInstance(appContext).dao()
                if (dao.getRoutineCount() == 0) {
                    val pushId = dao.insertRoutine(
                        RoutineEntity(name = "Pecho y Tríceps", splitTag = "Día 1 · Empuje", orderIndex = 0)
                    )
                    dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Press de Banca Plano", targetSets = 4, targetReps = "8-10", targetWeight = 80.0, unit = WeightUnit.KG, restSeconds = 120, orderIndex = 0))
                    dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Press Inclinado Mancuernas", targetSets = 3, targetReps = "10-12", targetWeight = 30.0, unit = WeightUnit.KG, restSeconds = 90, orderIndex = 1))
                    dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Fondos en Paralelas", targetSets = 3, targetReps = "10-12", targetWeight = 15.0, unit = WeightUnit.KG, restSeconds = 90, orderIndex = 2))
                    dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Extensión Tríceps Polea", targetSets = 3, targetReps = "12-15", targetWeight = 25.0, unit = WeightUnit.KG, restSeconds = 60, orderIndex = 3))

                    val pullId = dao.insertRoutine(
                        RoutineEntity(name = "Espalda y Bíceps", splitTag = "Día 2 · Tirón", orderIndex = 1)
                    )
                    dao.insertExercise(ExerciseEntity(routineId = pullId, name = "Dominadas Lastradas", targetSets = 4, targetReps = "6-8", targetWeight = 10.0, unit = WeightUnit.KG, restSeconds = 120, orderIndex = 0))
                    dao.insertExercise(ExerciseEntity(routineId = pullId, name = "Remo con Barra", targetSets = 4, targetReps = "8-10", targetWeight = 70.0, unit = WeightUnit.KG, restSeconds = 90, orderIndex = 1))
                    dao.insertExercise(ExerciseEntity(routineId = pullId, name = "Curl Bíceps Barra Z", targetSets = 3, targetReps = "10-12", targetWeight = 32.5, unit = WeightUnit.KG, restSeconds = 60, orderIndex = 2))

                    val legsId = dao.insertRoutine(
                        RoutineEntity(name = "Piernas y Core", splitTag = "Día 3 · Tren Inferior", orderIndex = 2)
                    )
                    dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Sentadilla Libre", targetSets = 4, targetReps = "6-8", targetWeight = 100.0, unit = WeightUnit.KG, restSeconds = 150, orderIndex = 0))
                    dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Peso Muerto Rumano", targetSets = 3, targetReps = "8-10", targetWeight = 90.0, unit = WeightUnit.KG, restSeconds = 120, orderIndex = 1))
                    dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Prensa 45°", targetSets = 3, targetReps = "12", targetWeight = 160.0, unit = WeightUnit.KG, restSeconds = 90, orderIndex = 2))
                }
            }
        }
    }
}
