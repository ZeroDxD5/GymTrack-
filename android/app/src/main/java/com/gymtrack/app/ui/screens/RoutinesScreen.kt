package com.gymtrack.app.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.ExerciseEntity
import com.gymtrack.app.data.model.RoutineEntity
import com.gymtrack.app.data.model.RoutineWithExercises
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.ui.theme.GymColors

@Composable
fun RoutinesScreen(
    routines: List<RoutineWithExercises>,
    defaultUnit: WeightUnit,
    onStartWorkout: (RoutineWithExercises) -> Unit,
    onSaveRoutine: (Long?, String, String) -> Unit,
    onDeleteRoutine: (RoutineEntity) -> Unit,
    onSaveExercise: (Long, Long?, String, Int, String, Double, WeightUnit, Int) -> Unit,
    onDeleteExercise: (ExerciseEntity) -> Unit
) {
    var editingRoutine by remember { mutableStateOf<RoutineEntity?>(null) }
    var showRoutineDialog by remember { mutableStateOf(false) }

    var exerciseDialogRoutineId by remember { mutableStateOf<Long?>(null) }
    var editingExercise by remember { mutableStateOf<ExerciseEntity?>(null) }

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
                Column {
                    Text(
                        text = "Mis Rutinas",
                        style = MaterialTheme.typography.headlineMedium,
                        color = GymColors.TextPrimary
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Organiza tus días por grupo muscular y comienza a entrenar.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )
                }
            }

            items(routines, key = { it.routine.id }) { item ->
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

                        Spacer(Modifier.height(12.dp))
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
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = ex.name,
                                            style = MaterialTheme.typography.titleMedium,
                                            color = GymColors.TextPrimary
                                        )
                                        Text(
                                            text = "${ex.targetSets} series · ${ex.targetReps} reps · ${ex.targetWeight} ${ex.unit.label} · ${ex.restSeconds}s desc.",
                                            style = MaterialTheme.typography.bodyMedium,
                                            color = GymColors.TextSecondary
                                        )
                                    }
                                    Row {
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
                                onClick = { onStartWorkout(item) },
                                enabled = item.exercises.isNotEmpty(),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = GymColors.VoltLime,
                                    contentColor = GymColors.TextOnAccent
                                ),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.PlayArrow, contentDescription = null)
                                Spacer(Modifier.width(6.dp))
                                Text("Entrenar", fontWeight = FontWeight.Bold)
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
            onConfirm = { name, splitTag ->
                onSaveRoutine(editingRoutine?.id, name, splitTag)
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
}

@Composable
private fun RoutineEditorDialog(
    initial: RoutineEntity?,
    onDismiss: () -> Unit,
    onConfirm: (String, String) -> Unit
) {
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var splitTag by remember { mutableStateOf(initial?.splitTag ?: "") }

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
            }
        },
        confirmButton = {
            Button(
                onClick = { onConfirm(name, splitTag) },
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
