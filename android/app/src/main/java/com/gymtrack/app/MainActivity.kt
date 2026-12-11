package com.gymtrack.app

import android.app.Application
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.gymtrack.app.ui.screens.ActiveWorkoutScreen
import com.gymtrack.app.ui.screens.CatalogScreen
import com.gymtrack.app.ui.screens.HistoryProgressScreen
import com.gymtrack.app.ui.screens.OnboardingScreen
import com.gymtrack.app.ui.screens.RoutinesScreen
import com.gymtrack.app.ui.screens.SettingsScreen
import com.gymtrack.app.ui.theme.GymColors
import com.gymtrack.app.ui.theme.GymTrackTheme
import com.gymtrack.app.ui.viewmodel.GymTrackViewModel

class GymTrackApp : Application()

private enum class GymTab(val route: String, val label: String, val icon: ImageVector) {
    Routines("routines", "Rutinas", Icons.Default.FitnessCenter),
    Catalog("catalog", "Catálogo", Icons.Default.Explore),
    Active("active", "Entreno", Icons.Default.PlayCircle),
    History("history", "Progreso", Icons.Default.History),
    Settings("settings", "Ajustes", Icons.Default.Settings)
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            GymTrackTheme {
                GymTrackRoot()
            }
        }
    }
}

@Composable
private fun GymTrackRoot(viewModel: GymTrackViewModel = viewModel()) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route ?: GymTab.Routines.route

    val catalog by viewModel.catalogExercises.collectAsState()
    val routines by viewModel.routines.collectAsState()
    val activeWorkout by viewModel.activeWorkout.collectAsState()
    val restSeconds by viewModel.restRemainingSeconds.collectAsState()
    val history by viewModel.history.collectAsState()
    val exerciseNames by viewModel.loggedExercises.collectAsState()
    val selectedExercise by viewModel.selectedExerciseForChart.collectAsState()
    val evolution by viewModel.maxWeightEvolution.collectAsState()
    val preferences by viewModel.preferences.collectAsState()
    val updateState by viewModel.updateState.collectAsState()
    val showOnboarding by viewModel.showOnboarding.collectAsState()

    when (showOnboarding) {
        null -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(GymColors.Background)
            )
            return
        }
        true -> {
            OnboardingScreen(
                onCompleteWithPlan = { goal, days, equipment, difficulty ->
                    viewModel.completeOnboardingWithPlan(goal, days, equipment, difficulty)
                },
                onSkip = {
                    viewModel.skipOnboarding()
                }
            )
            return
        }
        false -> Unit
    }

    Scaffold(
        containerColor = GymColors.Background,
        bottomBar = {
            NavigationBar(containerColor = GymColors.Surface) {
                GymTab.entries.forEach { tab ->
                    val selected = currentRoute == tab.route
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(tab.route) {
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = GymColors.TextOnAccent,
                            selectedTextColor = GymColors.VoltLime,
                            indicatorColor = GymColors.VoltLime,
                            unselectedIconColor = GymColors.TextSecondary,
                            unselectedTextColor = GymColors.TextSecondary
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = if (activeWorkout != null) GymTab.Active.route else GymTab.Routines.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(GymTab.Routines.route) {
                RoutinesScreen(
                    routines = routines,
                    catalog = catalog,
                    defaultUnit = preferences.defaultUnit,
                    onStartWorkout = { routine, difficulty ->
                        viewModel.startWorkout(routine, difficulty)
                        navController.navigate(GymTab.Active.route) {
                            launchSingleTop = true
                        }
                    },
                    onSaveRoutine = viewModel::createOrUpdateRoutine,
                    onUpdateRoutineDifficulty = viewModel::updateRoutineDifficulty,
                    onDeleteRoutine = viewModel::deleteRoutine,
                    onSaveExercise = { rId, exId, name, sets, reps, weight, unit, rest ->
                        viewModel.saveExercise(rId, exId, name, sets, reps, weight, unit, rest)
                    },
                    onDeleteExercise = viewModel::deleteExercise,
                    onGeneratePlan = viewModel::generateAndSaveWeeklyPlan
                )
            }
            composable(GymTab.Catalog.route) {
                CatalogScreen(
                    catalog = catalog,
                    routines = routines,
                    soundEnabled = preferences.soundAlertEnabled,
                    vibrationEnabled = preferences.vibrationAlertEnabled,
                    onAddCatalogExerciseToRoutine = { routineId, catalogExercise, level ->
                        viewModel.addCatalogExerciseToRoutine(routineId, catalogExercise, level)
                    }
                )
            }
            composable(GymTab.Active.route) {
                ActiveWorkoutScreen(
                    activeWorkout = activeWorkout,
                    catalog = catalog,
                    restRemainingSeconds = restSeconds,
                    soundEnabled = preferences.soundAlertEnabled,
                    vibrationEnabled = preferences.vibrationAlertEnabled,
                    onToggleSet = viewModel::toggleSetCompleted,
                    onUpdateSetValues = viewModel::updateSetWeightAndReps,
                    onStartRest = viewModel::startRestTimer,
                    onAdjustRest = viewModel::adjustRestTimer,
                    onSkipRest = viewModel::skipRestTimer,
                    onFinishWorkout = {
                        viewModel.finishActiveWorkout {
                            navController.navigate(GymTab.History.route) {
                                launchSingleTop = true
                            }
                        }
                    },
                    onDiscardWorkout = viewModel::discardActiveWorkout
                )
            }
            composable(GymTab.History.route) {
                HistoryProgressScreen(
                    history = history,
                    exerciseNames = exerciseNames,
                    selectedExercise = selectedExercise,
                    evolutionPoints = evolution,
                    onSelectExercise = viewModel::selectExerciseForProgress
                )
            }
            composable(GymTab.Settings.route) {
                SettingsScreen(
                    preferences = preferences,
                    updateState = updateState,
                    onUpdateUnit = { viewModel.updatePreferences(unit = it) },
                    onToggleSound = { viewModel.updatePreferences(soundEnabled = it) },
                    onToggleVibration = { viewModel.updatePreferences(vibrationEnabled = it) },
                    onCheckUpdates = viewModel::checkForUpdates,
                    onDownloadAndInstall = viewModel::downloadAndInstallUpdate,
                    onReopenOnboarding = viewModel::reopenOnboarding
                )
            }
        }
    }
}
