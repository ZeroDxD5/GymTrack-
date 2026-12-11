package com.gymtrack.app.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.gymtrack.app.data.local.ActiveExerciseState
import com.gymtrack.app.data.local.ActiveSetProgress
import com.gymtrack.app.data.local.ActiveWorkoutSnapshot
import com.gymtrack.app.data.local.ActiveWorkoutStore
import com.gymtrack.app.data.local.GymTrackDatabase
import com.gymtrack.app.data.local.PlanGenerator
import com.gymtrack.app.data.local.UserPreferences
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.CompletedSetEntity
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.EquipmentType
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.ExerciseMaxWeightPoint
import com.gymtrack.app.data.model.ExerciseMode
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.RoutineWithExercises
import com.gymtrack.app.data.model.TrainingGoal
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.data.model.WorkoutSessionEntity
import com.gymtrack.app.data.model.WorkoutSessionWithSets
import com.gymtrack.app.data.update.GitHubReleaseInfo
import com.gymtrack.app.data.update.GitHubUpdateManager
import com.gymtrack.app.data.update.RestTimerAlertHelper
import com.gymtrack.app.data.update.UpdateCheckResult
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

sealed interface UpdateUiState {
    data object Idle : UpdateUiState
    data object Checking : UpdateUiState
    data class Available(val release: GitHubReleaseInfo) : UpdateUiState
    data class Downloading(val release: GitHubReleaseInfo, val progress: Float) : UpdateUiState
    data class UpToDate(val versionName: String) : UpdateUiState
    data class Error(val message: String) : UpdateUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
class GymTrackViewModel(application: Application) : AndroidViewModel(application) {

    private val dao = GymTrackDatabase.getInstance(application).dao()
    private val workoutStore = ActiveWorkoutStore(application)
    private val updateManager = GitHubUpdateManager(application)

    val catalogExercises: StateFlow<List<CatalogExerciseEntity>> = dao.observeCatalogExercises()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val routines: StateFlow<List<RoutineWithExercises>> = dao.observeRoutinesWithExercises()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val history: StateFlow<List<WorkoutSessionWithSets>> = dao.observeWorkoutHistory()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val loggedExercises: StateFlow<List<String>> = dao.observeLoggedExerciseNames()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val preferences: StateFlow<UserPreferences> = workoutStore.preferencesFlow
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), UserPreferences())

    val activeWorkout: StateFlow<ActiveWorkoutSnapshot?> = workoutStore.activeWorkoutFlow
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    private val _selectedExerciseForChart = MutableStateFlow<String?>(null)
    val selectedExerciseForChart: StateFlow<String?> = _selectedExerciseForChart.asStateFlow()

    val maxWeightEvolution: StateFlow<List<ExerciseMaxWeightPoint>> = _selectedExerciseForChart
        .flatMapLatest { exerciseName ->
            if (exerciseName.isNullOrBlank()) flowOf(emptyList())
            else dao.observeMaxWeightEvolution(exerciseName)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    private val _restRemainingSeconds = MutableStateFlow(0)
    val restRemainingSeconds: StateFlow<Int> = _restRemainingSeconds.asStateFlow()

    private val _updateState = MutableStateFlow<UpdateUiState>(UpdateUiState.Idle)
    val updateState: StateFlow<UpdateUiState> = _updateState.asStateFlow()

    private val _forceShowOnboarding = MutableStateFlow(false)
    val showOnboarding: StateFlow<Boolean?> = combine(
        workoutStore.preferencesFlow,
        _forceShowOnboarding
    ) { prefs, force ->
        !prefs.onboardingCompleted || force
    }.stateIn(viewModelScope, SharingStarted.Eagerly, null)

    private var timerJob: Job? = null

    init {
        viewModelScope.launch {
            workoutStore.activeWorkoutFlow.collect { snapshot ->
                val endAt = snapshot?.restEndTimeMillis
                if (endAt != null && endAt > System.currentTimeMillis()) {
                    startCountdownLoop(endAt)
                } else {
                    _restRemainingSeconds.value = 0
                }
            }
        }
        viewModelScope.launch {
            loggedExercises.collect { names ->
                if (_selectedExerciseForChart.value == null && names.isNotEmpty()) {
                    _selectedExerciseForChart.value = names.first()
                }
            }
        }
    }

    // --- Rutinas, Catálogo y Ejercicios ---

    fun createOrUpdateRoutine(
        routineId: Long?,
        name: String,
        splitTag: String,
        difficulty: DifficultyLevel = DifficultyLevel.NORMAL
    ) {
        if (name.isBlank()) return
        viewModelScope.launch {
            if (routineId == null) {
                dao.insertRoutine(
                    RoutineEntity(
                        name = name.trim(),
                        splitTag = splitTag.trim(),
                        difficulty = difficulty,
                        orderIndex = routines.value.size
                    )
                )
            } else {
                val existing = routines.value.firstOrNull { it.routine.id == routineId }?.routine
                dao.updateRoutine(
                    RoutineEntity(
                        id = routineId,
                        name = name.trim(),
                        splitTag = splitTag.trim(),
                        difficulty = difficulty,
                        orderIndex = existing?.orderIndex ?: 0,
                        createdAt = existing?.createdAt ?: System.currentTimeMillis()
                    )
                )
            }
        }
    }

    fun updateRoutineDifficulty(routine: RoutineEntity, difficulty: DifficultyLevel) {
        viewModelScope.launch {
            dao.updateRoutine(routine.copy(difficulty = difficulty))
        }
    }

    fun deleteRoutine(routine: RoutineEntity) {
        viewModelScope.launch {
            dao.deleteRoutine(routine)
        }
    }

    fun generateAndSaveWeeklyPlan(
        goal: TrainingGoal,
        daysPerWeek: Int,
        equipment: EquipmentType,
        difficulty: DifficultyLevel,
        replaceExisting: Boolean
    ) {
        viewModelScope.launch {
            val plan = PlanGenerator.generateWeeklyPlan(
                goal = goal,
                daysPerWeek = daysPerWeek,
                equipment = equipment,
                difficulty = difficulty,
                unit = preferences.value.defaultUnit
            )
            dao.saveGeneratedPlan(
                replaceExisting = replaceExisting,
                routinesWithExercises = plan
            )
        }
    }

    fun completeOnboardingWithPlan(
        goal: TrainingGoal,
        daysPerWeek: Int,
        equipment: EquipmentType,
        difficulty: DifficultyLevel
    ) {
        viewModelScope.launch {
            val plan = PlanGenerator.generateWeeklyPlan(
                goal = goal,
                daysPerWeek = daysPerWeek,
                equipment = equipment,
                difficulty = difficulty,
                unit = preferences.value.defaultUnit
            )
            dao.saveGeneratedPlan(
                replaceExisting = true,
                routinesWithExercises = plan
            )
            workoutStore.setOnboardingCompleted(true)
            _forceShowOnboarding.value = false
        }
    }

    fun skipOnboarding() {
        viewModelScope.launch {
            workoutStore.setOnboardingCompleted(true)
            _forceShowOnboarding.value = false
        }
    }

    fun reopenOnboarding() {
        _forceShowOnboarding.value = true
    }

    fun saveExercise(
        routineId: Long,
        exerciseId: Long?,
        name: String,
        sets: Int,
        reps: String,
        weight: Double,
        unit: WeightUnit,
        restSeconds: Int,
        catalogId: String? = null
    ) {
        if (name.isBlank()) return
        viewModelScope.launch {
            val existingRoutine = routines.value.firstOrNull { it.routine.id == routineId }
            val existingExercise = if (exerciseId != null) {
                existingRoutine?.exercises?.firstOrNull { it.id == exerciseId }
            } else {
                null
            }
            val entity = ExerciseEntity(
                id = exerciseId ?: 0L,
                routineId = routineId,
                name = name.trim(),
                targetSets = sets.coerceIn(1, 20),
                targetReps = reps.trim().ifBlank { "10" },
                targetWeight = weight.coerceAtLeast(0.0),
                unit = unit,
                restSeconds = restSeconds.coerceIn(15, 600),
                catalogId = catalogId ?: existingExercise?.catalogId,
                orderIndex = existingExercise?.orderIndex ?: (existingRoutine?.exercises?.size ?: 0)
            )
            if (exerciseId == null) dao.insertExercise(entity) else dao.updateExercise(entity)
        }
    }

    fun addCatalogExerciseToRoutine(
        routineId: Long,
        catalogExercise: CatalogExerciseEntity,
        level: DifficultyLevel
    ) {
        viewModelScope.launch {
            val unit = preferences.value.defaultUnit
            val convertedWeight = if (unit == WeightUnit.LB && catalogExercise.baseWeightKg > 0) {
                kotlin.math.round(catalogExercise.baseWeightKg * 2.20462)
            } else {
                catalogExercise.baseWeightKg
            }
            dao.insertExercise(
                ExerciseEntity(
                    routineId = routineId,
                    name = catalogExercise.name,
                    targetSets = catalogExercise.adjustedSets(level),
                    targetReps = catalogExercise.adjustedReps(level),
                    targetWeight = convertedWeight,
                    unit = unit,
                    restSeconds = catalogExercise.adjustedRestSeconds(level),
                    catalogId = catalogExercise.id
                )
            )
        }
    }

    fun deleteExercise(exercise: ExerciseEntity) {
        viewModelScope.launch {
            dao.deleteExercise(exercise)
        }
    }

    // --- Entrenamiento Activo ---

    fun startWorkout(
        routineWithExercises: RoutineWithExercises,
        difficulty: DifficultyLevel = routineWithExercises.routine.difficulty
    ) {
        viewModelScope.launch {
            val catalogMap = catalogExercises.value.associateBy { it.id }
            val catalogByName = catalogExercises.value.associateBy { it.name.lowercase() }

            val exercisesState = routineWithExercises.exercises.map { ex ->
                val cat = ex.catalogId?.let { catalogMap[it] } ?: catalogByName[ex.name.lowercase()]
                val adjustedSets = when (difficulty) {
                    DifficultyLevel.FACIL -> maxOf(2, ex.targetSets - 1)
                    DifficultyLevel.NORMAL -> ex.targetSets
                    DifficultyLevel.DIFICIL -> minOf(6, ex.targetSets + 1)
                }
                val adjustedRest = when (difficulty) {
                    DifficultyLevel.FACIL -> (ex.restSeconds + 30).coerceAtMost(180)
                    DifficultyLevel.NORMAL -> ex.restSeconds
                    DifficultyLevel.DIFICIL -> (ex.restSeconds - 20).coerceAtLeast(30)
                }
                val adjustedRepsLabel = cat?.adjustedReps(difficulty) ?: ex.targetReps
                val defaultReps = adjustedRepsLabel.split("-", " ", "s").firstOrNull()?.toIntOrNull() ?: 10

                ActiveExerciseState(
                    exerciseId = ex.id,
                    name = ex.name,
                    targetReps = adjustedRepsLabel,
                    unit = ex.unit,
                    restSeconds = adjustedRest,
                    catalogId = cat?.id ?: ex.catalogId,
                    mode = cat?.mode ?: ExerciseMode.REPS_WEIGHT,
                    contractSeconds = cat?.contractSeconds ?: 0,
                    relaxSeconds = cat?.relaxSeconds ?: 0,
                    sets = (1..adjustedSets).map { setNum ->
                        ActiveSetProgress(
                            setNumber = setNum,
                            weight = ex.targetWeight,
                            reps = defaultReps,
                            completed = false
                        )
                    }
                )
            }
            val snapshot = ActiveWorkoutSnapshot(
                routineId = routineWithExercises.routine.id,
                routineName = routineWithExercises.routine.name,
                difficulty = difficulty,
                startedAt = System.currentTimeMillis(),
                restEndTimeMillis = null,
                restTotalSeconds = preferences.value.defaultRestSeconds,
                exercises = exercisesState
            )
            workoutStore.saveActiveWorkout(snapshot)
        }
    }

    fun updateSetWeightAndReps(exerciseIndex: Int, setIndex: Int, weight: Double, reps: Int) {
        val current = activeWorkout.value ?: return
        val updatedExercises = current.exercises.mapIndexed { eIdx, ex ->
            if (eIdx != exerciseIndex) ex
            else ex.copy(
                sets = ex.sets.mapIndexed { sIdx, set ->
                    if (sIdx != setIndex) set
                    else set.copy(weight = weight.coerceAtLeast(0.0), reps = reps.coerceAtLeast(0))
                }
            )
        }
        viewModelScope.launch {
            workoutStore.saveActiveWorkout(current.copy(exercises = updatedExercises))
        }
    }

    fun toggleSetCompleted(exerciseIndex: Int, setIndex: Int) {
        val current = activeWorkout.value ?: return
        var becameCompleted = false
        var exerciseRest = preferences.value.defaultRestSeconds

        val updatedExercises = current.exercises.mapIndexed { eIdx, ex ->
            if (eIdx != exerciseIndex) ex
            else {
                exerciseRest = ex.restSeconds
                ex.copy(
                    sets = ex.sets.mapIndexed { sIdx, set ->
                        if (sIdx != setIndex) set
                        else {
                            becameCompleted = !set.completed
                            set.copy(completed = !set.completed)
                        }
                    }
                )
            }
        }

        val nextRestEnd = if (becameCompleted) {
            System.currentTimeMillis() + exerciseRest * 1000L
        } else {
            current.restEndTimeMillis
        }

        viewModelScope.launch {
            workoutStore.saveActiveWorkout(
                current.copy(
                    exercises = updatedExercises,
                    restEndTimeMillis = nextRestEnd,
                    restTotalSeconds = if (becameCompleted) exerciseRest else current.restTotalSeconds
                )
            )
        }
    }

    fun startRestTimer(seconds: Int) {
        val current = activeWorkout.value ?: return
        val endMillis = System.currentTimeMillis() + seconds * 1000L
        viewModelScope.launch {
            workoutStore.saveActiveWorkout(
                current.copy(restEndTimeMillis = endMillis, restTotalSeconds = seconds)
            )
        }
    }

    fun adjustRestTimer(deltaSeconds: Int) {
        val current = activeWorkout.value ?: return
        val now = System.currentTimeMillis()
        val baseEnd = current.restEndTimeMillis ?: now
        val newEnd = (baseEnd + deltaSeconds * 1000L).coerceAtLeast(now)
        viewModelScope.launch {
            workoutStore.saveActiveWorkout(current.copy(restEndTimeMillis = newEnd))
        }
    }

    fun skipRestTimer() {
        val current = activeWorkout.value ?: return
        timerJob?.cancel()
        _restRemainingSeconds.value = 0
        viewModelScope.launch {
            workoutStore.saveActiveWorkout(current.copy(restEndTimeMillis = null))
        }
    }

    private fun startCountdownLoop(endAtMillis: Long) {
        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            while (true) {
                val remaining = ((endAtMillis - System.currentTimeMillis() + 999L) / 1000L).toInt()
                if (remaining <= 0) {
                    _restRemainingSeconds.value = 0
                    val prefs = preferences.value
                    RestTimerAlertHelper.triggerAlert(
                        context = getApplication(),
                        playSound = prefs.soundAlertEnabled,
                        vibrate = prefs.vibrationAlertEnabled
                    )
                    val snapshot = activeWorkout.value
                    if (snapshot != null && snapshot.restEndTimeMillis != null) {
                        workoutStore.saveActiveWorkout(snapshot.copy(restEndTimeMillis = null))
                    }
                    break
                }
                _restRemainingSeconds.value = remaining
                delay(250L)
            }
        }
    }

    fun finishActiveWorkout(onFinished: () -> Unit) {
        val current = activeWorkout.value ?: return
        viewModelScope.launch {
            val completedSets = mutableListOf<CompletedSetEntity>()
            var totalVolumeKg = 0.0

            current.exercises.forEach { ex ->
                ex.sets.filter { it.completed }.forEach { set ->
                    val weightInKg = if (ex.unit == WeightUnit.LB) set.weight * 0.45359237 else set.weight
                    totalVolumeKg += weightInKg * set.reps
                    completedSets.add(
                        CompletedSetEntity(
                            sessionId = 0L,
                            exerciseName = ex.name,
                            setNumber = set.setNumber,
                            actualWeight = set.weight,
                            actualReps = set.reps,
                            unit = ex.unit
                        )
                    )
                }
            }

            if (completedSets.isNotEmpty()) {
                val finishedAt = System.currentTimeMillis()
                val durationSeconds = ((finishedAt - current.startedAt) / 1000L).coerceAtLeast(1L)
                dao.saveCompletedWorkout(
                    session = WorkoutSessionEntity(
                        routineId = current.routineId,
                        routineName = "${current.routineName} (${current.difficulty.label})",
                        startedAt = current.startedAt,
                        finishedAt = finishedAt,
                        durationSeconds = durationSeconds,
                        totalVolumeKg = totalVolumeKg,
                        completedSetsCount = completedSets.size
                    ),
                    sets = completedSets
                )
            }

            timerJob?.cancel()
            _restRemainingSeconds.value = 0
            workoutStore.saveActiveWorkout(null)
            onFinished()
        }
    }

    fun discardActiveWorkout() {
        timerJob?.cancel()
        _restRemainingSeconds.value = 0
        viewModelScope.launch {
            workoutStore.saveActiveWorkout(null)
        }
    }

    // --- Progreso y Preferencias ---

    fun selectExerciseForProgress(name: String) {
        _selectedExerciseForChart.value = name
    }

    fun updatePreferences(
        unit: WeightUnit? = null,
        restSeconds: Int? = null,
        soundEnabled: Boolean? = null,
        vibrationEnabled: Boolean? = null
    ) {
        viewModelScope.launch {
            workoutStore.updatePreferences(unit, restSeconds, soundEnabled, vibrationEnabled)
        }
    }

    // --- Auto-actualización desde GitHub Releases ---

    fun checkForUpdates() {
        viewModelScope.launch {
            _updateState.value = UpdateUiState.Checking
            when (val result = updateManager.checkLatestRelease()) {
                is UpdateCheckResult.Success -> {
                    _updateState.value = UpdateUiState.Available(result.release)
                }
                is UpdateCheckResult.UpToDate -> {
                    _updateState.value = UpdateUiState.UpToDate(result.currentVersion)
                }
                is UpdateCheckResult.Error -> {
                    _updateState.value = UpdateUiState.Error(result.message)
                }
            }
        }
    }

    fun downloadAndInstallUpdate(release: GitHubReleaseInfo) {
        viewModelScope.launch {
            _updateState.value = UpdateUiState.Downloading(release, 0f)
            val result = updateManager.downloadAndInstallApk(release) { progress ->
                _updateState.value = UpdateUiState.Downloading(release, progress)
            }
            result.onFailure { ex ->
                _updateState.value = UpdateUiState.Error(
                    ex.localizedMessage ?: "No se pudo descargar o instalar el paquete APK."
                )
            }
        }
    }
}
