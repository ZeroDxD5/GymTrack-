package com.gymtrack.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.CompletedSetEntity
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.data.model.WorkoutSessionEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

@Database(
    entities = [
        CatalogExerciseEntity::class,
        RoutineEntity::class,
        ExerciseEntity::class,
        WorkoutSessionEntity::class,
        CompletedSetEntity::class
    ],
    version = 4,
    exportSchema = false
)
@TypeConverters(GymTrackConverters::class)
abstract class GymTrackDatabase : RoomDatabase() {
    abstract fun dao(): GymTrackDao

    companion object {
        @Volatile
        private var INSTANCE: GymTrackDatabase? = null

        private val seedMutex = Mutex()
        private val seedScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

        private val MIGRATION_3_4 = object : Migration(3, 4) {
            override fun migrate(db: SupportSQLiteDatabase) {
                // El esquema SQLite entre v3 y v4 no cambia columnas ni tablas;
                // los nuevos enums se almacenan como texto y el catálogo de 54 ejercicios
                // se actualiza automáticamente en SeedCallback.onOpen().
            }
        }

        fun getInstance(context: Context): GymTrackDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    GymTrackDatabase::class.java,
                    "gymtrack_database.db"
                )
                    .addMigrations(MIGRATION_3_4)
                    .fallbackToDestructiveMigration()
                    .addCallback(SeedCallback(context.applicationContext))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class SeedCallback(private val appContext: Context) : Callback() {
        @Volatile
        private var isNewDatabase = false

        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            isNewDatabase = true
        }

        override fun onOpen(db: SupportSQLiteDatabase) {
            super.onOpen(db)
            val shouldSeedStarterRoutines = isNewDatabase
            isNewDatabase = false
            seedScope.launch {
                seedMutex.withLock {
                    runCatching {
                        val dao = getInstance(appContext).dao()
                        if (dao.getCatalogCount() < CatalogSeedData.defaultCatalog.size) {
                            dao.insertCatalogExercises(CatalogSeedData.defaultCatalog)
                        }
                        if (shouldSeedStarterRoutines && dao.getRoutineCount() == 0) {
                            val pushId = dao.insertRoutine(
                                RoutineEntity(
                                    name = "Pecho y Tríceps",
                                    splitTag = "Día 1 · Empuje",
                                    difficulty = DifficultyLevel.NORMAL,
                                    orderIndex = 0
                                )
                            )
                            dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Press de Banca Plano", targetSets = 4, targetReps = "8-10", targetWeight = 80.0, unit = WeightUnit.KG, restSeconds = 120, catalogId = "cat-bench-press", orderIndex = 0))
                            dao.insertExercise(ExerciseEntity(routineId = pushId, name = "Estiramiento de Pectoral en Marco", targetSets = 3, targetReps = "30s", targetWeight = 0.0, unit = WeightUnit.KG, restSeconds = 30, catalogId = "cat-doorway-pec-stretch", orderIndex = 1))

                            val postureId = dao.insertRoutine(
                                RoutineEntity(
                                    name = "Postura y Suelo Pélvico",
                                    splitTag = "Bienestar · Diario",
                                    difficulty = DifficultyLevel.FACIL,
                                    orderIndex = 1
                                )
                            )
                            dao.insertExercise(ExerciseEntity(routineId = postureId, name = "Chin Tucks (Retracción Cervical)", targetSets = 3, targetReps = "12-15", targetWeight = 0.0, unit = WeightUnit.KG, restSeconds = 45, catalogId = "cat-chin-tucks", orderIndex = 0))
                            dao.insertExercise(ExerciseEntity(routineId = postureId, name = "Wall Angels (Ángeles en la Pared)", targetSets = 3, targetReps = "10-12", targetWeight = 0.0, unit = WeightUnit.KG, restSeconds = 45, catalogId = "cat-wall-angels", orderIndex = 1))
                            dao.insertExercise(ExerciseEntity(routineId = postureId, name = "Contracciones Sostenidas de Kegel", targetSets = 3, targetReps = "6s / 6s", targetWeight = 0.0, unit = WeightUnit.KG, restSeconds = 60, catalogId = "cat-kegel-hold", orderIndex = 2))

                            val legsId = dao.insertRoutine(
                                RoutineEntity(
                                    name = "Piernas y Core",
                                    splitTag = "Día 2 · Tren Inferior",
                                    difficulty = DifficultyLevel.NORMAL,
                                    orderIndex = 2
                                )
                            )
                            dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Sentadilla Libre", targetSets = 4, targetReps = "8-10", targetWeight = 100.0, unit = WeightUnit.KG, restSeconds = 120, catalogId = "cat-squat", orderIndex = 0))
                            dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Peso Muerto", targetSets = 3, targetReps = "6-8", targetWeight = 90.0, unit = WeightUnit.KG, restSeconds = 150, catalogId = "cat-deadlift", orderIndex = 1))
                            dao.insertExercise(ExerciseEntity(routineId = legsId, name = "Plancha Abdominal", targetSets = 3, targetReps = "40s", targetWeight = 0.0, unit = WeightUnit.KG, restSeconds = 60, catalogId = "cat-plank", orderIndex = 2))
                        }
                    }
                }
            }
        }
    }
}
