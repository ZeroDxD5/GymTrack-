package com.gymtrack.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalIconToggleButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.local.ActiveWorkoutSnapshot
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.ExerciseMode
import com.gymtrack.app.ui.theme.GymColors
import kotlinx.coroutines.delay

@Composable
fun ActiveWorkoutScreen(
    activeWorkout: ActiveWorkoutSnapshot?,
    catalog: List<CatalogExerciseEntity>,
    restRemainingSeconds: Int,
    soundEnabled: Boolean,
    vibrationEnabled: Boolean,
    onToggleSet: (Int, Int) -> Unit,
    onUpdateSetValues: (Int, Int, Double, Int) -> Unit,
    onStartRest: (Int) -> Unit,
    onAdjustRest: (Int) -> Unit,
    onSkipRest: () -> Unit,
    onFinishWorkout: () -> Unit,
    onDiscardWorkout: () -> Unit
) {
    if (activeWorkout == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "Sin entrenamiento activo",
                style = MaterialTheme.typography.titleLarge,
                color = GymColors.TextPrimary
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "Selecciona una rutina en Mis Rutinas y presiona Entrenar para iniciar tu sesión.",
                style = MaterialTheme.typography.bodyMedium,
                color = GymColors.TextSecondary
            )
        }
        return
    }

    var elapsedSeconds by remember { mutableLongStateOf(0L) }
    LaunchedEffect(activeWorkout.startedAt) {
        while (true) {
            elapsedSeconds = ((System.currentTimeMillis() - activeWorkout.startedAt) / 1000L).coerceAtLeast(0L)
            delay(1000L)
        }
    }

    val catalogById = remember(catalog) { catalog.associateBy { it.id } }
    val catalogByName = remember(catalog) { catalog.associateBy { it.name.lowercase() } }
    var infoDialogExercise by remember { mutableStateOf<CatalogExerciseEntity?>(null) }

    val totalSets = activeWorkout.exercises.sumOf { it.sets.size }
    val doneSets = activeWorkout.exercises.sumOf { ex -> ex.sets.count { it.completed } }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
    ) {
        Spacer(Modifier.height(12.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "${activeWorkout.routineName} · ${activeWorkout.difficulty.label}",
                    style = MaterialTheme.typography.titleLarge,
                    color = GymColors.TextPrimary
                )
                Text(
                    text = "${formatDuration(elapsedSeconds)} · $doneSets/$totalSets series completadas",
                    style = MaterialTheme.typography.labelMedium,
                    color = GymColors.VoltLime
                )
            }
            TextButton(onClick = onDiscardWorkout) {
                Icon(Icons.Default.Close, contentDescription = null, tint = GymColors.Danger)
                Spacer(Modifier.width(4.dp))
                Text("Descartar", color = GymColors.Danger)
            }
        }

        Spacer(Modifier.height(10.dp))

        // Temporizador de descanso integrado
        Card(
            colors = CardDefaults.cardColors(containerColor = GymColors.SurfaceElevated),
            border = BorderStroke(
                1.dp,
                if (restRemainingSeconds > 0) GymColors.EnergeticOrange else GymColors.BorderSubtle
            ),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Default.Timer,
                            contentDescription = null,
                            tint = if (restRemainingSeconds > 0) GymColors.EnergeticOrange else GymColors.TextSecondary
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = if (restRemainingSeconds > 0) {
                                "Descanso: ${formatDuration(restRemainingSeconds.toLong())}"
                            } else {
                                "Temporizador de descanso"
                            },
                            style = MaterialTheme.typography.titleMedium,
                            color = GymColors.TextPrimary
                        )
                    }
                    if (restRemainingSeconds > 0) {
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            TextButton(onClick = { onAdjustRest(-15) }) {
                                Text("-15s", color = GymColors.TextPrimary)
                            }
                            TextButton(onClick = { onAdjustRest(15) }) {
                                Text("+15s", color = GymColors.TextPrimary)
                            }
                            TextButton(onClick = onSkipRest) {
                                Text("Saltar", color = GymColors.EnergeticOrange)
                            }
                        }
                    } else {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(60, 90, 120).forEach { sec ->
                                OutlinedButton(
                                    onClick = { onStartRest(sec) },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    border = BorderStroke(1.dp, GymColors.BorderSubtle)
                                ) {
                                    Text("${sec}s", color = GymColors.TextPrimary)
                                }
                            }
                        }
                    }
                }
                if (restRemainingSeconds > 0 && activeWorkout.restTotalSeconds > 0) {
                    Spacer(Modifier.height(8.dp))
                    LinearProgressIndicator(
                        progress = {
                            (restRemainingSeconds.toFloat() / activeWorkout.restTotalSeconds.toFloat()).coerceIn(0f, 1f)
                        },
                        color = GymColors.EnergeticOrange,
                        trackColor = GymColors.BorderSubtle,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(bottom = 16.dp)
        ) {
            itemsIndexed(activeWorkout.exercises) { exIdx, exercise ->
                val linkedCatalog = exercise.catalogId?.let { catalogById[it] }
                    ?: catalogByName[exercise.name.lowercase()]

                Card(
                    colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                    border = BorderStroke(1.dp, GymColors.BorderSubtle),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .let { mod ->
                                        if (linkedCatalog != null) {
                                            mod.clickable { infoDialogExercise = linkedCatalog }
                                        } else {
                                            mod
                                        }
                                    }
                            ) {
                                Text(
                                    text = exercise.name,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = if (linkedCatalog != null) GymColors.VoltLime else GymColors.TextPrimary
                                )
                                Text(
                                    text = "Objetivo: ${exercise.targetReps} · Descanso ${exercise.restSeconds}s",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = GymColors.TextSecondary
                                )
                            }
                            if (linkedCatalog != null) {
                                IconButton(onClick = { infoDialogExercise = linkedCatalog }) {
                                    Icon(
                                        Icons.Default.HelpOutline,
                                        contentDescription = "¿Para qué sirve?",
                                        tint = GymColors.VoltLime
                                    )
                                }
                            }
                        }

                        if (linkedCatalog != null &&
                            (exercise.mode == ExerciseMode.KEGEL_CYCLE || exercise.mode == ExerciseMode.BREATH_BOX)
                        ) {
                            Spacer(Modifier.height(8.dp))
                            GuidedPhaseTimerCard(
                                exercise = linkedCatalog,
                                level = activeWorkout.difficulty,
                                soundEnabled = soundEnabled,
                                vibrationEnabled = vibrationEnabled
                            )
                        }

                        Spacer(Modifier.height(10.dp))

                        exercise.sets.forEachIndexed { setIdx, set ->
                            var weightText by remember(activeWorkout.startedAt, exIdx, setIdx) {
                                mutableStateOf(
                                    if (set.weight == 0.0) "" else set.weight.toString().removeSuffix(".0")
                                )
                            }
                            var repsText by remember(activeWorkout.startedAt, exIdx, setIdx) {
                                mutableStateOf(if (set.reps == 0) "" else set.reps.toString())
                            }
                            LaunchedEffect(set.weight) {
                                if (weightText.toDoubleOrNull() != set.weight) {
                                    weightText = if (set.weight == 0.0) "" else set.weight.toString().removeSuffix(".0")
                                }
                            }
                            LaunchedEffect(set.reps) {
                                if (repsText.toIntOrNull() != set.reps) {
                                    repsText = if (set.reps == 0) "" else set.reps.toString()
                                }
                            }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = "S${set.setNumber}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = GymColors.TextSecondary,
                                    modifier = Modifier.width(28.dp)
                                )
                                OutlinedTextField(
                                    value = weightText,
                                    onValueChange = { raw ->
                                        val normalized = raw.replace(',', '.')
                                        weightText = normalized
                                        onUpdateSetValues(
                                            exIdx,
                                            setIdx,
                                            normalized.toDoubleOrNull() ?: 0.0,
                                            set.reps
                                        )
                                    },
                                    label = { Text(exercise.unit.label) },
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                    singleLine = true,
                                    modifier = Modifier.weight(1f)
                                )
                                OutlinedTextField(
                                    value = repsText,
                                    onValueChange = { raw ->
                                        repsText = raw
                                        onUpdateSetValues(
                                            exIdx,
                                            setIdx,
                                            set.weight,
                                            raw.toIntOrNull() ?: 0
                                        )
                                    },
                                    label = { Text("Reps") },
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                    singleLine = true,
                                    modifier = Modifier.weight(1f)
                                )
                                FilledTonalIconToggleButton(
                                    checked = set.completed,
                                    onCheckedChange = { onToggleSet(exIdx, setIdx) },
                                    colors = IconButtonDefaults.filledTonalIconToggleButtonColors(
                                        checkedContainerColor = GymColors.VoltLime,
                                        checkedContentColor = GymColors.TextOnAccent,
                                        containerColor = GymColors.SurfaceElevated,
                                        contentColor = GymColors.TextSecondary
                                    )
                                ) {
                                    Icon(Icons.Default.Check, contentDescription = "Marcar serie")
                                }
                            }
                        }
                    }
                }
            }
        }

        Button(
            onClick = onFinishWorkout,
            enabled = doneSets > 0,
            colors = ButtonDefaults.buttonColors(
                containerColor = GymColors.VoltLime,
                contentColor = GymColors.TextOnAccent
            ),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp)
                .height(52.dp)
        ) {
            Text("Finalizar y Guardar Entrenamiento", fontWeight = FontWeight.Bold)
        }
    }

    infoDialogExercise?.let { cat ->
        ExerciseInfoDialog(
            exercise = cat,
            onDismiss = { infoDialogExercise = null }
        )
    }
}

private fun formatDuration(totalSeconds: Long): String {
    val mins = totalSeconds / 60
    val secs = totalSeconds % 60
    return "%02d:%02d".format(mins, secs)
}
