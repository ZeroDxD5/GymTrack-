package com.gymtrack.app.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.ExerciseMode
import com.gymtrack.app.data.model.WeightUnit
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "gymtrack_prefs")

data class ActiveSetProgress(
    val setNumber: Int,
    val weight: Double,
    val reps: Int,
    val completed: Boolean
)

data class ActiveExerciseState(
    val exerciseId: Long,
    val name: String,
    val targetReps: String,
    val unit: WeightUnit,
    val restSeconds: Int,
    val catalogId: String? = null,
    val mode: ExerciseMode = ExerciseMode.REPS_WEIGHT,
    val contractSeconds: Int = 0,
    val relaxSeconds: Int = 0,
    val sets: List<ActiveSetProgress>
)

data class ActiveWorkoutSnapshot(
    val routineId: Long?,
    val routineName: String,
    val difficulty: DifficultyLevel = DifficultyLevel.NORMAL,
    val startedAt: Long,
    val restEndTimeMillis: Long?,
    val restTotalSeconds: Int,
    val exercises: List<ActiveExerciseState>
)

data class UserPreferences(
    val defaultUnit: WeightUnit = WeightUnit.KG,
    val defaultRestSeconds: Int = 90,
    val soundAlertEnabled: Boolean = true,
    val vibrationAlertEnabled: Boolean = true,
    val onboardingCompleted: Boolean = false
)

class ActiveWorkoutStore(private val context: Context) {

    private object Keys {
        val ACTIVE_WORKOUT_JSON = stringPreferencesKey("active_workout_json")
        val DEFAULT_UNIT = stringPreferencesKey("default_unit")
        val DEFAULT_REST_SECONDS = intPreferencesKey("default_rest_seconds")
        val SOUND_ALERT_ENABLED = booleanPreferencesKey("sound_alert_enabled")
        val VIBRATION_ALERT_ENABLED = booleanPreferencesKey("vibration_alert_enabled")
        val ONBOARDING_COMPLETED = booleanPreferencesKey("onboarding_completed")
    }

    val preferencesFlow: Flow<UserPreferences> = context.dataStore.data.map { prefs ->
        UserPreferences(
            defaultUnit = runCatching {
                WeightUnit.valueOf(prefs[Keys.DEFAULT_UNIT] ?: WeightUnit.KG.name)
            }.getOrDefault(WeightUnit.KG),
            defaultRestSeconds = prefs[Keys.DEFAULT_REST_SECONDS] ?: 90,
            soundAlertEnabled = prefs[Keys.SOUND_ALERT_ENABLED] ?: true,
            vibrationAlertEnabled = prefs[Keys.VIBRATION_ALERT_ENABLED] ?: true,
            onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false
        )
    }

    val activeWorkoutFlow: Flow<ActiveWorkoutSnapshot?> = context.dataStore.data.map { prefs ->
        val raw = prefs[Keys.ACTIVE_WORKOUT_JSON] ?: return@map null
        decodeSnapshot(raw)
    }

    suspend fun saveActiveWorkout(snapshot: ActiveWorkoutSnapshot?) {
        context.dataStore.edit { prefs ->
            if (snapshot == null) {
                prefs.remove(Keys.ACTIVE_WORKOUT_JSON)
            } else {
                prefs[Keys.ACTIVE_WORKOUT_JSON] = encodeSnapshot(snapshot)
            }
        }
    }

    suspend fun updatePreferences(
        defaultUnit: WeightUnit? = null,
        defaultRestSeconds: Int? = null,
        soundEnabled: Boolean? = null,
        vibrationEnabled: Boolean? = null
    ) {
        context.dataStore.edit { prefs ->
            defaultUnit?.let { prefs[Keys.DEFAULT_UNIT] = it.name }
            defaultRestSeconds?.let { prefs[Keys.DEFAULT_REST_SECONDS] = it }
            soundEnabled?.let { prefs[Keys.SOUND_ALERT_ENABLED] = it }
            vibrationEnabled?.let { prefs[Keys.VIBRATION_ALERT_ENABLED] = it }
        }
    }

    suspend fun setOnboardingCompleted(completed: Boolean) {
        context.dataStore.edit { prefs ->
            prefs[Keys.ONBOARDING_COMPLETED] = completed
        }
    }

    private fun encodeSnapshot(snapshot: ActiveWorkoutSnapshot): String {
        val root = JSONObject().apply {
            put("routineId", snapshot.routineId ?: JSONObject.NULL)
            put("routineName", snapshot.routineName)
            put("difficulty", snapshot.difficulty.name)
            put("startedAt", snapshot.startedAt)
            put("restEndTimeMillis", snapshot.restEndTimeMillis ?: JSONObject.NULL)
            put("restTotalSeconds", snapshot.restTotalSeconds)
            val exArray = JSONArray()
            snapshot.exercises.forEach { ex ->
                val exObj = JSONObject().apply {
                    put("exerciseId", ex.exerciseId)
                    put("name", ex.name)
                    put("targetReps", ex.targetReps)
                    put("unit", ex.unit.name)
                    put("restSeconds", ex.restSeconds)
                    put("catalogId", ex.catalogId ?: JSONObject.NULL)
                    put("mode", ex.mode.name)
                    put("contractSeconds", ex.contractSeconds)
                    put("relaxSeconds", ex.relaxSeconds)
                    val setsArray = JSONArray()
                    ex.sets.forEach { set ->
                        setsArray.put(
                            JSONObject().apply {
                                put("setNumber", set.setNumber)
                                put("weight", set.weight)
                                put("reps", set.reps)
                                put("completed", set.completed)
                            }
                        )
                    }
                    put("sets", setsArray)
                }
                exArray.put(exObj)
            }
            put("exercises", exArray)
        }
        return root.toString()
    }

    private fun decodeSnapshot(raw: String): ActiveWorkoutSnapshot? {
        return runCatching {
            val root = JSONObject(raw)
            val exArray = root.getJSONArray("exercises")
            val exercises = buildList {
                for (i in 0 until exArray.length()) {
                    val exObj = exArray.getJSONObject(i)
                    val setsArray = exObj.getJSONArray("sets")
                    val sets = buildList {
                        for (j in 0 until setsArray.length()) {
                            val sObj = setsArray.getJSONObject(j)
                            add(
                                ActiveSetProgress(
                                    setNumber = sObj.getInt("setNumber"),
                                    weight = sObj.getDouble("weight"),
                                    reps = sObj.getInt("reps"),
                                    completed = sObj.getBoolean("completed")
                                )
                            )
                        }
                    }
                    add(
                        ActiveExerciseState(
                            exerciseId = exObj.getLong("exerciseId"),
                            name = exObj.getString("name"),
                            targetReps = exObj.getString("targetReps"),
                            unit = runCatching {
                                WeightUnit.valueOf(exObj.optString("unit", WeightUnit.KG.name))
                            }.getOrDefault(WeightUnit.KG),
                            restSeconds = exObj.getInt("restSeconds"),
                            catalogId = if (exObj.isNull("catalogId")) null else exObj.optString("catalogId").takeIf { it.isNotBlank() },
                            mode = runCatching {
                                ExerciseMode.valueOf(exObj.optString("mode", ExerciseMode.REPS_WEIGHT.name))
                            }.getOrDefault(ExerciseMode.REPS_WEIGHT),
                            contractSeconds = exObj.optInt("contractSeconds", 0),
                            relaxSeconds = exObj.optInt("relaxSeconds", 0),
                            sets = sets
                        )
                    )
                }
            }
            ActiveWorkoutSnapshot(
                routineId = if (root.isNull("routineId")) null else root.getLong("routineId"),
                routineName = root.getString("routineName"),
                difficulty = runCatching {
                    DifficultyLevel.valueOf(root.optString("difficulty", DifficultyLevel.NORMAL.name))
                }.getOrDefault(DifficultyLevel.NORMAL),
                startedAt = root.getLong("startedAt"),
                restEndTimeMillis = if (root.isNull("restEndTimeMillis")) null else root.getLong("restEndTimeMillis"),
                restTotalSeconds = root.optInt("restTotalSeconds", 90),
                exercises = exercises
            )
        }.getOrNull()
    }
}
