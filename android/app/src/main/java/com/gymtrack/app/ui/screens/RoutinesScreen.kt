package com.gymtrack.app.ui.screens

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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.EquipmentType
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.RoutineWithExercises
import com.gymtrack.app.data.model.TrainingGoal
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.ui.components.HowToStepByStepSection
import com.gymtrack.app.ui.components.MuscleMapCanvas
import com.gymtrack.app.ui.theme.GymColors

@Composable
fun RoutinesScreen(
    routines: List<RoutineWithExercises>,
    catalog: List<CatalogExerciseEntity>,
    defaultUnit: WeightUnit,
    onStartWorkout: (RoutineWithExercises, DifficultyLevel) -> Unit,
    onSaveRoutine: (Long?, String, String, DifficultyLevel) -> Unit,
    onUpdateRoutineDifficulty: (RoutineEntity, DifficultyLevel) -> Unit,
    onDeleteRoutine: (RoutineEntity) -> Unit,
    onSaveExercise: (Long, Long?, String, Int, String, Double, WeightUnit, Int) -> Unit,
    onDeleteExercise: (ExerciseEntity) -> Unit,
    onGeneratePlan: (TrainingGoal, Int, EquipmentType, DifficultyLevel, Boolean) -> Unit
) {
    var editingRoutine by remember { mutableStateOf<RoutineEntity?>(null) }
    var showRoutineDialog by remember { mutableStateOf(false) }
    var showPlanGeneratorDialog by remember { mutableStateOf(false) }

    var exerciseDialogRoutineId by remember { mutableStateOf<Long?>(null) }
    var editingExercise by remember { mutableStateOf<ExerciseEntity?>(null) }

    var infoDialogCatalog by remember { mutableStateOf<CatalogExerciseEntity?>(null) }
    val catalogById = remember(catalog) { catalog.associateBy { it.id } }
    val catalogByName = remember(catalog) { catalog.associateBy { it.name.lowercase() } }

    Scaffold(
        containerColor = GymColors.Background,
        floatingActionButton = {
            FloatingActionButton(
                onClick = {
                    editingRoutine = null
                    showRoutineDialog = true
                },
                containerColor = GymColors.VoltLime,
                contentColor = GymColors.TextOnAccent
            ) {
                Icon(Icons.Default.Add, contentDescription = "Nueva rutina")
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "Mis Rutinas",
                        style = MaterialTheme.typography.headlineMedium,
                        color = GymColors.TextPrimary
                    )
                    Text(
                        text = "Elige el nivel de dificultad (Fácil, Normal, Difícil) o genera una semana completa según tu objetivo.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = { showPlanGeneratorDialog = true },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = GymColors.VoltLime,
                                contentColor = GymColors.TextOnAccent
                            ),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(Icons.Default.AutoAwesome, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text("Generar Plan Completo", fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = {
                                editingRoutine = null
                                showRoutineDialog = true
                            },
                            border = BorderStroke(1.dp, GymColors.BorderSubtle),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, tint = GymColors.TextPrimary)
                            Spacer(Modifier.width(4.dp))
                            Text("Nueva", color = GymColors.TextPrimary)
                        }
                    }
                }
            }

            if (routines.isEmpty()) {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                        border = BorderStroke(1.dp, GymColors.BorderSubtle),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(20.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = "Todavía no tienes rutinas creadas",
                                style = MaterialTheme.typography.titleMedium,
                                color = GymColors.TextPrimary
                            )
                            Text(
                                text = "Usa «Generar Plan Completo» para crear una semana automática o toca «Nueva» para armar la tuya.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextSecondary
                            )
                        }
                    }
                }
            }

            items(routines, key = { it.routine.id }) { item ->
                val level = item.routine.difficulty
                Card(
                    colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                    border = BorderStroke(1.dp, GymColors.BorderSubtle),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                if (item.routine.splitTag.isNotBlank()) {
                                    Text(
                                        text = item.routine.splitTag,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = GymColors.VoltLime
                                    )
                                }
                                Text(
                                    text = item.routine.name,
                                    style = MaterialTheme.typography.titleLarge,
                                    color = GymColors.TextPrimary
                                )
                            }
                            Row {
                                IconButton(onClick = {
                                    editingRoutine = item.routine
                                    showRoutineDialog = true
                                }) {
                                    Icon(
                                        Icons.Default.Edit,
                                        contentDescription = "Editar rutina",
                                        tint = GymColors.TextSecondary
                                    )
                                }
                                IconButton(onClick = { onDeleteRoutine(item.routine) }) {
                                    Icon(
                                        Icons.Default.Delete,
                                        contentDescription = "Eliminar rutina",
                                        tint = GymColors.Danger
                                    )
                                }
                            }
                        }

                        // Selector de nivel por rutina
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            DifficultyLevel.entries.forEach { option ->
                                FilterChip(
                                    selected = level == option,
                                    onClick = { onUpdateRoutineDifficulty(item.routine, option) },
                                    label = { Text(option.label) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = GymColors.VoltLime,
                                        selectedLabelColor = GymColors.TextOnAccent
                                    )
                                )
                            }
                        }
                        Text(
                            text = level.description,
                            style = MaterialTheme.typography.labelMedium,
                            color = GymColors.TextSecondary
                        )

                        Spacer(Modifier.height(10.dp))
                        HorizontalDivider(color = GymColors.BorderSubtle)
                        Spacer(Modifier.height(8.dp))

                        if (item.exercises.isEmpty()) {
                            Text(
                                text = "Aún no hay ejercicios en esta rutina.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextSecondary,
                                modifier = Modifier.padding(vertical = 8.dp)
                            )
                        } else {
                            item.exercises.forEach { ex ->
                                val linkedCatalog = ex.catalogId?.let { catalogById[it] }
                                    ?: catalogByName[ex.name.lowercase()]

                                val previewSets = when (level) {
                                    DifficultyLevel.FACIL -> maxOf(2, ex.targetSets - 1)
                                    DifficultyLevel.NORMAL -> ex.targetSets
                                    DifficultyLevel.DIFICIL -> minOf(6, ex.targetSets + 1)
                                }
                                val previewRest = when (level) {
                                    DifficultyLevel.FACIL -> (ex.restSeconds + 30).coerceAtMost(180)
                                    DifficultyLevel.NORMAL -> ex.restSeconds
                                    DifficultyLevel.DIFICIL -> (ex.restSeconds - 20).coerceAtLeast(30)
                                }
                                val previewReps = linkedCatalog?.adjustedReps(level) ?: ex.targetReps

                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(
                                        modifier = Modifier
                                            .weight(1f)
                                            .let { mod ->
                                                if (linkedCatalog != null) {
                                                    mod.clickable { infoDialogCatalog = linkedCatalog }
                                                } else {
                                                    mod
                                                }
                                            }
                                    ) {
                                        Text(
                                            text = ex.name,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = if (linkedCatalog != null) GymColors.VoltLime else GymColors.TextPrimary
                                        )
                                        Text(
                                            text = "$previewSets series · $previewReps · ${ex.targetWeight} ${ex.unit.label} · ${previewRest}s desc.",
                                            style = MaterialTheme.typography.bodyMedium,
                                            color = GymColors.TextSecondary
                                        )
                                    }
                                    Row {
                                        if (linkedCatalog != null) {
                                            IconButton(onClick = { infoDialogCatalog = linkedCatalog }) {
                                                Icon(
                                                    Icons.Default.HelpOutline,
                                                    contentDescription = "¿Para qué sirve?",
                                                    tint = GymColors.VoltLime
                                                )
                                            }
                                        }
                                        IconButton(onClick = {
                                            editingExercise = ex
                                            exerciseDialogRoutineId = item.routine.id
                                        }) {
                                            Icon(
                                                Icons.Default.Edit,
                                                contentDescription = "Editar ejercicio",
                                                tint = GymColors.TextSecondary
                                            )
                                        }
                                        IconButton(onClick = { onDeleteExercise(ex) }) {
                                            Icon(
                                                Icons.Default.Delete,
                                                contentDescription = "Eliminar ejercicio",
                                                tint = GymColors.TextSecondary
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Spacer(Modifier.height(12.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            OutlinedButton(
                                onClick = {
                                    editingExercise = null
                                    exerciseDialogRoutineId = item.routine.id
                                },
                                border = BorderStroke(1.dp, GymColors.BorderSubtle),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.Add, contentDescription = null, tint = GymColors.TextPrimary)
                                Spacer(Modifier.width(6.dp))
                                Text("Ejercicio", color = GymColors.TextPrimary)
                            }

                            Button(
                                onClick = { onStartWorkout(item, level) },
                                enabled = item.exercises.isNotEmpty(),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = GymColors.VoltLime,
                                    contentColor = GymColors.TextOnAccent
                                ),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.PlayArrow, contentDescription = null)
                                Spacer(Modifier.width(6.dp))
                                Text("Entrenar (${level.label})", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            item { Spacer(Modifier.height(72.dp)) }
        }
    }

    if (showRoutineDialog) {
        RoutineEditorDialog(
            initial = editingRoutine,
            onDismiss = { showRoutineDialog = false },
            onConfirm = { name, splitTag, diff ->
                onSaveRoutine(editingRoutine?.id, name, splitTag, diff)
                showRoutineDialog = false
            }
        )
    }

    exerciseDialogRoutineId?.let { routineId ->
        ExerciseEditorDialog(
            initial = editingExercise,
            defaultUnit = defaultUnit,
            onDismiss = { exerciseDialogRoutineId = null },
            onConfirm = { name, sets, reps, weight, unit, restSeconds ->
                onSaveExercise(routineId, editingExercise?.id, name, sets, reps, weight, unit, restSeconds)
                exerciseDialogRoutineId = null
            }
        )
    }

    infoDialogCatalog?.let { cat ->
        ExerciseInfoDialog(
            exercise = cat,
            onDismiss = { infoDialogCatalog = null }
        )
    }

    if (showPlanGeneratorDialog) {
        PlanGeneratorDialog(
            hasExistingRoutines = routines.isNotEmpty(),
            onDismiss = { showPlanGeneratorDialog = false },
            onConfirm = { goal, days, equipment, difficulty, replaceExisting ->
                onGeneratePlan(goal, days, equipment, difficulty, replaceExisting)
                showPlanGeneratorDialog = false
            }
        )
    }
}

@Composable
fun ExerciseInfoDialog(
    exercise: CatalogExerciseEntity,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = GymColors.SurfaceElevated,
        title = {
            Text(
                text = exercise.name,
                color = GymColors.TextPrimary
            )
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                HowToStepByStepSection(exercise = exercise)
                HorizontalDivider(color = GymColors.BorderSubtle)
                MuscleMapCanvas(
                    primaryMuscles = exercise.primaryMuscles,
                    secondaryMuscles = exercise.secondaryMuscles
                )
                HorizontalDivider(color = GymColors.BorderSubtle)
                Text("¿Para qué sirve este ejercicio?", color = GymColors.TextPrimary, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("Beneficios principales", color = GymColors.VoltLime, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Text(exercise.benefits, color = GymColors.TextPrimary, style = MaterialTheme.typography.bodyMedium)
                Text("Zonas que activa", color = GymColors.VoltLime, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Text(exercise.activatedZonesSummary, color = GymColors.TextPrimary, style = MaterialTheme.typography.bodyMedium)
                Text("Consejos de técnica", color = GymColors.VoltLime, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Text(exercise.techniqueTips, color = GymColors.TextPrimary, style = MaterialTheme.typography.bodyMedium)
            }
        },
        confirmButton = {
            Button(
                onClick = onDismiss,
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                )
            ) {
                Text("Entendido", fontWeight = FontWeight.Bold)
            }
        }
    )
}

@Composable
private fun PlanGeneratorDialog(
    hasExistingRoutines: Boolean,
    onDismiss: () -> Unit,
    onConfirm: (TrainingGoal, Int, EquipmentType, DifficultyLevel, Boolean) -> Unit
) {
    var selectedGoal by remember { mutableStateOf(TrainingGoal.HIPERTROFIA) }
    var daysPerWeek by remember { mutableIntStateOf(3) }
    var selectedEquipment by remember { mutableStateOf(EquipmentType.GIMNASIO) }
    var selectedDifficulty by remember { mutableStateOf(DifficultyLevel.NORMAL) }
    var replaceExisting by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = GymColors.SurfaceElevated,
        title = {
            Text(
                text = "Generar Plan Completo",
                color = GymColors.TextPrimary
            )
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Objetivo principal:", style = MaterialTheme.typography.labelMedium, color = GymColors.VoltLime, fontWeight = FontWeight.Bold)
                TrainingGoal.entries.forEach { goal ->
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (selectedGoal == goal) GymColors.Surface else GymColors.Background
                        ),
                        border = BorderStroke(
                            1.dp,
                            if (selectedGoal == goal) GymColors.VoltLime else GymColors.BorderSubtle
                        ),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { selectedGoal = goal }
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text(
                                text = goal.label,
                                style = MaterialTheme.typography.titleSmall,
                                color = if (selectedGoal == goal) GymColors.VoltLime else GymColors.TextPrimary,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = goal.subtitle,
                                style = MaterialTheme.typography.bodySmall,
                                color = GymColors.TextSecondary
                            )
                        }
                    }
                }

                Text("Días por semana:", style = MaterialTheme.typography.labelMedium, color = GymColors.VoltLime, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(2, 3, 4, 5).forEach { days ->
                        FilterChip(
                            selected = daysPerWeek == days,
                            onClick = { daysPerWeek = days },
                            label = { Text("$days días") },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }

                Text("Equipamiento disponible:", style = MaterialTheme.typography.labelMedium, color = GymColors.VoltLime, fontWeight = FontWeight.Bold)
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    EquipmentType.entries.forEach { eq ->
                        FilterChip(
                            selected = selectedEquipment == eq,
                            onClick = { selectedEquipment = eq },
                            label = { Text(eq.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }

                Text("Nivel de dificultad:", style = MaterialTheme.typography.labelMedium, color = GymColors.VoltLime, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    DifficultyLevel.entries.forEach { diff ->
                        FilterChip(
                            selected = selectedDifficulty == diff,
                            onClick = { selectedDifficulty = diff },
                            label = { Text(diff.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }

                if (hasExistingRoutines) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { replaceExisting = !replaceExisting },
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = replaceExisting,
                            onCheckedChange = { replaceExisting = it },
                            colors = CheckboxDefaults.colors(
                                checkedColor = GymColors.VoltLime,
                                checkmarkColor = GymColors.TextOnAccent
                            )
                        )
                        Text(
                            text = "Reemplazar rutinas actuales",
                            style = MaterialTheme.typography.bodyMedium,
                            color = GymColors.TextPrimary
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(
                        selectedGoal,
                        daysPerWeek,
                        selectedEquipment,
                        selectedDifficulty,
                        replaceExisting
                    )
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                )
            ) {
                Text("Crear Plan ($daysPerWeek días)", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = GymColors.TextSecondary)
            }
        }
    )
}

@Composable
private fun RoutineEditorDialog(
    initial: RoutineEntity?,
    onDismiss: () -> Unit,
    onConfirm: (String, String, DifficultyLevel) -> Unit
) {
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var splitTag by remember { mutableStateOf(initial?.splitTag ?: "") }
    var difficulty by remember { mutableStateOf(initial?.difficulty ?: DifficultyLevel.NORMAL) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = GymColors.SurfaceElevated,
        title = {
            Text(
                text = if (initial == null) "Nueva Rutina" else "Editar Rutina",
                color = GymColors.TextPrimary
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Nombre (ej. Pecho y Tríceps)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = splitTag,
                    onValueChange = { splitTag = it },
                    label = { Text("Día o grupo (ej. Día 1 · Empuje)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Text("Nivel de dificultad:", style = MaterialTheme.typography.labelMedium, color = GymColors.TextSecondary)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    DifficultyLevel.entries.forEach { level ->
                        FilterChip(
                            selected = difficulty == level,
                            onClick = { difficulty = level },
                            label = { Text(level.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onConfirm(name, splitTag, difficulty) },
                enabled = name.isNotBlank(),
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                )
            ) {
                Text("Guardar", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = GymColors.TextSecondary)
            }
        }
    )
}

@Composable
private fun ExerciseEditorDialog(
    initial: ExerciseEntity?,
    defaultUnit: WeightUnit,
    onDismiss: () -> Unit,
    onConfirm: (String, Int, String, Double, WeightUnit, Int) -> Unit
) {
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var setsText by remember { mutableStateOf(initial?.targetSets?.toString() ?: "4") }
    var repsText by remember { mutableStateOf(initial?.targetReps ?: "10") }
    var weightText by remember { mutableStateOf(initial?.targetWeight?.toString() ?: "60") }
    var restText by remember { mutableStateOf(initial?.restSeconds?.toString() ?: "90") }
    var unit by remember { mutableStateOf(initial?.unit ?: defaultUnit) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = GymColors.SurfaceElevated,
        title = {
            Text(
                text = if (initial == null) "Agregar Ejercicio" else "Editar Ejercicio",
                color = GymColors.TextPrimary
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Nombre del ejercicio") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = setsText,
                        onValueChange = { setsText = it },
                        label = { Text("Series") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = repsText,
                        onValueChange = { repsText = it },
                        label = { Text("Reps obj.") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = weightText,
                        onValueChange = { weightText = it },
                        label = { Text("Peso") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = restText,
                        onValueChange = { restText = it },
                        label = { Text("Descanso (s)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    WeightUnit.entries.forEach { option ->
                        FilterChip(
                            selected = unit == option,
                            onClick = { unit = option },
                            label = { Text(option.label.uppercase()) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent
                            )
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(
                        name,
                        setsText.toIntOrNull() ?: 3,
                        repsText,
                        weightText.toDoubleOrNull() ?: 0.0,
                        unit,
                        restText.toIntOrNull() ?: 90
                    )
                },
                enabled = name.isNotBlank(),
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                )
            ) {
                Text("Guardar", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar", color = GymColors.TextSecondary)
            }
        }
    )
}
