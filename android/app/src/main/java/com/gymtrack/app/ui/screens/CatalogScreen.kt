package com.gymtrack.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.ExerciseCategory
import com.gymtrack.app.data.model.ExerciseMode
import com.gymtrack.app.data.model.RoutineWithExercises
import com.gymtrack.app.data.update.RestTimerAlertHelper
import com.gymtrack.app.ui.components.HowToStepByStepSection
import com.gymtrack.app.ui.components.MuscleMapCanvas
import com.gymtrack.app.ui.theme.GymColors
import kotlinx.coroutines.delay

@Composable
fun CatalogScreen(
    catalog: List<CatalogExerciseEntity>,
    routines: List<RoutineWithExercises>,
    soundEnabled: Boolean,
    vibrationEnabled: Boolean,
    onAddCatalogExerciseToRoutine: (Long, CatalogExerciseEntity, DifficultyLevel) -> Unit
) {
    var selectedCategory by remember { mutableStateOf<ExerciseCategory?>(null) }
    var selectedDifficultyFilter by remember { mutableStateOf<DifficultyLevel?>(null) }
    var activeLevel by remember { mutableStateOf(DifficultyLevel.NORMAL) }
    var selectedExercise by remember { mutableStateOf<CatalogExerciseEntity?>(null) }
    var routinePickerExercise by remember { mutableStateOf<CatalogExerciseEntity?>(null) }

    val filteredCatalog = remember(catalog, selectedCategory, selectedDifficultyFilter) {
        catalog.filter { item ->
            (selectedCategory == null || item.category == selectedCategory) &&
                (selectedDifficultyFilter == null || item.defaultDifficulty == selectedDifficultyFilter)
        }
    }

    val previewExercise = selectedExercise
        ?.takeIf { item -> filteredCatalog.any { it.id == item.id } }
        ?: filteredCatalog.firstOrNull()

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Catálogo y Mapa Muscular",
                    style = MaterialTheme.typography.headlineMedium,
                    color = GymColors.TextPrimary
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "Explora ejercicios de fuerza, postura, suelo pélvico y movilidad según tu nivel.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = GymColors.TextSecondary
                )
            }
        }

        // Selector de nivel para ajustar series/repeticiones/tiempos + filtro opcional
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Nivel de Dificultad",
                    style = MaterialTheme.typography.labelMedium,
                    color = GymColors.TextSecondary
                )
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    FilterChip(
                        selected = selectedDifficultyFilter == null,
                        onClick = { selectedDifficultyFilter = null },
                        label = { Text("Todos") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = GymColors.SurfaceElevated,
                            selectedLabelColor = GymColors.VoltLime
                        )
                    )
                    DifficultyLevel.entries.forEach { level ->
                        FilterChip(
                            selected = activeLevel == level && selectedDifficultyFilter == level,
                            onClick = {
                                activeLevel = level
                                selectedDifficultyFilter =
                                    if (selectedDifficultyFilter == level) null else level
                            },
                            label = { Text(level.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    DifficultyLevel.entries.forEach { level ->
                        OutlinedButton(
                            onClick = { activeLevel = level },
                            border = BorderStroke(
                                1.dp,
                                if (activeLevel == level) GymColors.VoltLime else GymColors.BorderSubtle
                            ),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(
                                text = "Modo ${level.label}",
                                style = MaterialTheme.typography.labelMedium,
                                color = if (activeLevel == level) GymColors.VoltLime else GymColors.TextSecondary
                            )
                        }
                    }
                }
            }
        }

        // Filtro por categorías
        item {
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedCategory == null,
                    onClick = { selectedCategory = null },
                    label = { Text("Todas las categorías") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = GymColors.VoltLime,
                        selectedLabelColor = GymColors.TextOnAccent
                    )
                )
                ExerciseCategory.entries.forEach { cat ->
                    FilterChip(
                        selected = selectedCategory == cat,
                        onClick = { selectedCategory = cat },
                        label = { Text(cat.label) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = GymColors.VoltLime,
                            selectedLabelColor = GymColors.TextOnAccent
                        )
                    )
                }
            }
        }

        // Mapa Muscular Interactivo + Ficha del ejercicio seleccionado
        if (previewExercise != null) {
            item(key = "detail-${previewExercise.id}") {
                ExerciseDetailCard(
                    exercise = previewExercise,
                    activeLevel = activeLevel,
                    soundEnabled = soundEnabled,
                    vibrationEnabled = vibrationEnabled,
                    onAddToRoutine = { routinePickerExercise = previewExercise }
                )
            }
        }

        item {
            Text(
                text = "Ejercicios (${filteredCatalog.size})",
                style = MaterialTheme.typography.titleLarge,
                color = GymColors.TextPrimary
            )
        }

        items(filteredCatalog, key = { it.id }) { item ->
            val isSelected = previewExercise?.id == item.id
            Card(
                colors = CardDefaults.cardColors(
                    containerColor = if (isSelected) GymColors.SurfaceElevated else GymColors.Surface
                ),
                border = BorderStroke(
                    1.dp,
                    if (isSelected) GymColors.VoltLime else GymColors.BorderSubtle
                ),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { selectedExercise = item }
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "${item.category.label} · ${item.defaultDifficulty.label}",
                            style = MaterialTheme.typography.labelMedium,
                            color = GymColors.VoltLime
                        )
                        Text(
                            text = item.name,
                            style = MaterialTheme.typography.titleMedium,
                            color = GymColors.TextPrimary
                        )
                        Text(
                            text = "${item.adjustedSets(activeLevel)} series · ${item.adjustedReps(activeLevel)} · ${item.adjustedRestSeconds(activeLevel)}s desc.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = GymColors.TextSecondary
                        )
                    }

                    IconButton(onClick = { routinePickerExercise = item }) {
                        Icon(
                            Icons.Default.Add,
                            contentDescription = "Agregar a rutina",
                            tint = GymColors.VoltLime
                        )
                    }
                }
            }
        }
    }

    routinePickerExercise?.let { catalogItem ->
        AddToRoutineDialog(
            exercise = catalogItem,
            initialLevel = activeLevel,
            routines = routines,
            onDismiss = { routinePickerExercise = null },
            onConfirm = { routineId, chosenLevel ->
                onAddCatalogExerciseToRoutine(routineId, catalogItem, chosenLevel)
                routinePickerExercise = null
            }
        )
    }
}

@Composable
private fun ExerciseDetailCard(
    exercise: CatalogExerciseEntity,
    activeLevel: DifficultyLevel,
    soundEnabled: Boolean,
    vibrationEnabled: Boolean,
    onAddToRoutine: () -> Unit
) {
    var infoExpanded by remember(exercise.id) { mutableStateOf(true) }

    Card(
        colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
        border = BorderStroke(1.dp, GymColors.BorderSubtle),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "${exercise.category.label} · Nivel ${activeLevel.label}",
                        style = MaterialTheme.typography.labelMedium,
                        color = GymColors.VoltLime
                    )
                    Text(
                        text = exercise.name,
                        style = MaterialTheme.typography.titleLarge,
                        color = GymColors.TextPrimary
                    )
                    Text(
                        text = "${exercise.adjustedSets(activeLevel)} series · ${exercise.adjustedReps(activeLevel)} · ${exercise.adjustedRestSeconds(activeLevel)}s descanso",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )
                }

                IconButton(onClick = { infoExpanded = !infoExpanded }) {
                    Icon(
                        Icons.Default.HelpOutline,
                        contentDescription = "¿Para qué sirve?",
                        tint = GymColors.VoltLime
                    )
                }
            }

            HowToStepByStepSection(exercise = exercise)

            HorizontalDivider(color = GymColors.BorderSubtle)

            MuscleMapCanvas(
                primaryMuscles = exercise.primaryMuscles,
                secondaryMuscles = exercise.secondaryMuscles
            )

            // Temporizador guiado de contracción/relajación para Kegel o Respiración
            if (exercise.mode == ExerciseMode.KEGEL_CYCLE || exercise.mode == ExerciseMode.BREATH_BOX) {
                GuidedPhaseTimerCard(
                    exercise = exercise,
                    level = activeLevel,
                    soundEnabled = soundEnabled,
                    vibrationEnabled = vibrationEnabled
                )
            }

            // Sección "¿Para qué sirve este ejercicio?"
            Card(
                colors = CardDefaults.cardColors(containerColor = GymColors.SurfaceElevated),
                border = BorderStroke(1.dp, GymColors.BorderSubtle),
                shape = RoundedCornerShape(12.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { infoExpanded = !infoExpanded }
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            Icons.Default.HelpOutline,
                            contentDescription = null,
                            tint = GymColors.VoltLime
                        )
                        Text(
                            text = "¿Para qué sirve este ejercicio?",
                            style = MaterialTheme.typography.titleMedium,
                            color = GymColors.TextPrimary
                        )
                    }

                    AnimatedVisibility(visible = infoExpanded) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            HorizontalDivider(color = GymColors.BorderSubtle)
                            InfoBlock(title = "Beneficios principales", body = exercise.benefits)
                            InfoBlock(title = "Músculos o zonas que activa", body = exercise.activatedZonesSummary)
                            InfoBlock(title = "Consejos clave de técnica", body = exercise.techniqueTips)
                        }
                    }
                }
            }

            Button(
                onClick = onAddToRoutine,
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.Add, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text("Agregar a una Rutina (${activeLevel.label})", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun InfoBlock(title: String, body: String) {
    Column {
        Text(
            text = title,
            style = MaterialTheme.typography.labelMedium,
            color = GymColors.VoltLime,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = body,
            style = MaterialTheme.typography.bodyMedium,
            color = GymColors.TextPrimary
        )
    }
}

@Composable
fun GuidedPhaseTimerCard(
    exercise: CatalogExerciseEntity,
    level: DifficultyLevel,
    soundEnabled: Boolean,
    vibrationEnabled: Boolean
) {
    val context = LocalContext.current
    val contractSecs = when (level) {
        DifficultyLevel.FACIL -> maxOf(2, exercise.contractSeconds - 1)
        DifficultyLevel.NORMAL -> maxOf(2, exercise.contractSeconds)
        DifficultyLevel.DIFICIL -> exercise.contractSeconds + 2
    }
    val relaxSecs = when (level) {
        DifficultyLevel.FACIL -> exercise.relaxSeconds + 2
        DifficultyLevel.NORMAL -> maxOf(2, exercise.relaxSeconds)
        DifficultyLevel.DIFICIL -> maxOf(2, exercise.relaxSeconds - 1)
    }

    var running by remember(exercise.id) { mutableStateOf(false) }
    var isContractPhase by remember(exercise.id) { mutableStateOf(true) }
    var secondsLeft by remember(exercise.id, contractSecs) { mutableIntStateOf(contractSecs) }
    var cyclesCompleted by remember(exercise.id) { mutableIntStateOf(0) }

    LaunchedEffect(running, isContractPhase, contractSecs, relaxSecs) {
        if (!running) return@LaunchedEffect
        while (running) {
            delay(1000L)
            if (secondsLeft > 1) {
                secondsLeft -= 1
            } else {
                RestTimerAlertHelper.triggerAlert(context, soundEnabled, vibrationEnabled)
                if (isContractPhase) {
                    isContractPhase = false
                    secondsLeft = relaxSecs
                } else {
                    isContractPhase = true
                    secondsLeft = contractSecs
                    cyclesCompleted += 1
                }
            }
        }
    }

    val phaseTotal = if (isContractPhase) contractSecs else relaxSecs
    val phaseLabel = if (exercise.mode == ExerciseMode.KEGEL_CYCLE) {
        if (isContractPhase) "Contrae suelo pélvico" else "Relaja por completo"
    } else {
        if (isContractPhase) "Inhala profundo" else "Exhala lento"
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = GymColors.SurfaceElevated),
        border = BorderStroke(
            1.dp,
            if (running && isContractPhase) GymColors.VoltLime
            else if (running) GymColors.EnergeticOrange
            else GymColors.BorderSubtle
        ),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = if (running) phaseLabel else "Temporizador guiado (${contractSecs}s / ${relaxSecs}s)",
                        style = MaterialTheme.typography.titleMedium,
                        color = if (isContractPhase) GymColors.VoltLime else GymColors.EnergeticOrange
                    )
                    Text(
                        text = "${secondsLeft}s · $cyclesCompleted ciclos completados",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )
                }

                Button(
                    onClick = {
                        if (running) {
                            running = false
                        } else {
                            isContractPhase = true
                            secondsLeft = contractSecs
                            running = true
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (running) GymColors.EnergeticOrange else GymColors.VoltLime,
                        contentColor = GymColors.TextOnAccent
                    )
                ) {
                    Icon(
                        if (running) Icons.Default.Stop else Icons.Default.PlayArrow,
                        contentDescription = null
                    )
                    Spacer(Modifier.width(4.dp))
                    Text(if (running) "Detener" else "Iniciar", fontWeight = FontWeight.Bold)
                }
            }

            if (running && phaseTotal > 0) {
                LinearProgressIndicator(
                    progress = { (secondsLeft.toFloat() / phaseTotal.toFloat()).coerceIn(0f, 1f) },
                    color = if (isContractPhase) GymColors.VoltLime else GymColors.EnergeticOrange,
                    trackColor = GymColors.BorderSubtle,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun AddToRoutineDialog(
    exercise: CatalogExerciseEntity,
    initialLevel: DifficultyLevel,
    routines: List<RoutineWithExercises>,
    onDismiss: () -> Unit,
    onConfirm: (Long, DifficultyLevel) -> Unit
) {
    var selectedRoutineId by remember { mutableStateOf(routines.firstOrNull()?.routine?.id) }
    var chosenLevel by remember { mutableStateOf(initialLevel) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = GymColors.SurfaceElevated,
        title = { Text("Agregar ${exercise.name}", color = GymColors.TextPrimary) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Nivel aplicado:", style = MaterialTheme.typography.labelMedium, color = GymColors.TextSecondary)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    DifficultyLevel.entries.forEach { level ->
                        FilterChip(
                            selected = chosenLevel == level,
                            onClick = { chosenLevel = level },
                            label = { Text(level.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }
                Text(
                    text = "Sugerencia: ${exercise.adjustedSets(chosenLevel)} series · ${exercise.adjustedReps(chosenLevel)} · ${exercise.adjustedRestSeconds(chosenLevel)}s descanso",
                    style = MaterialTheme.typography.bodyMedium,
                    color = GymColors.VoltLime
                )
                HorizontalDivider(color = GymColors.BorderSubtle)
                if (routines.isEmpty()) {
                    Text("Crea primero una rutina en Mis Rutinas.", color = GymColors.TextSecondary)
                } else {
                    routines.forEach { item ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { selectedRoutineId = item.routine.id },
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RadioButton(
                                selected = selectedRoutineId == item.routine.id,
                                onClick = { selectedRoutineId = item.routine.id }
                            )
                            Text(item.routine.name, color = GymColors.TextPrimary)
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { selectedRoutineId?.let { onConfirm(it, chosenLevel) } },
                enabled = selectedRoutineId != null,
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                )
            ) {
                Text("Agregar", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = GymColors.TextSecondary)
            }
        }
    )
}
