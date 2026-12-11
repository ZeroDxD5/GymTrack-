package com.gymtrack.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.ExerciseMaxWeightPoint
import com.gymtrack.app.data.model.WorkoutSessionWithSets
import com.gymtrack.app.ui.theme.GymColors
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun HistoryProgressScreen(
    history: List<WorkoutSessionWithSets>,
    exerciseNames: List<String>,
    selectedExercise: String?,
    evolutionPoints: List<ExerciseMaxWeightPoint>,
    onSelectExercise: (String) -> Unit
) {
    val dateFormat = remember { SimpleDateFormat("dd MMM yyyy · HH:mm", Locale.getDefault()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Historial y Progreso",
                    style = MaterialTheme.typography.headlineMedium,
                    color = GymColors.TextPrimary
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "Evolución de peso máximo por ejercicio y sesiones finalizadas.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = GymColors.TextSecondary
                )
            }
        }

        if (exerciseNames.isNotEmpty()) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                    border = BorderStroke(1.dp, GymColors.BorderSubtle),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "Evolución de Peso Máximo",
                            style = MaterialTheme.typography.titleMedium,
                            color = GymColors.TextPrimary
                        )
                        Spacer(Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            exerciseNames.forEach { name ->
                                FilterChip(
                                    selected = name == selectedExercise,
                                    onClick = { onSelectExercise(name) },
                                    label = { Text(name) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = GymColors.VoltLime,
                                        selectedLabelColor = GymColors.TextOnAccent
                                    )
                                )
                            }
                        }

                        Spacer(Modifier.height(14.dp))

                        if (evolutionPoints.isEmpty()) {
                            Text(
                                text = "Registra al menos una serie para visualizar la tendencia.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextSecondary
                            )
                        } else {
                            val pr = evolutionPoints.maxByOrNull { it.maxWeight }
                            if (pr != null) {
                                Text(
                                    text = "Récord personal: ${pr.maxWeight} ${pr.unit.label}",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = GymColors.VoltLime,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Spacer(Modifier.height(12.dp))
                            MaxWeightLineChart(
                                points = evolutionPoints,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(160.dp)
                            )
                        }
                    }
                }
            }
        }

        item {
            Text(
                text = "Sesiones Guardadas (${history.size})",
                style = MaterialTheme.typography.titleLarge,
                color = GymColors.TextPrimary
            )
        }

        if (history.isEmpty()) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                    border = BorderStroke(1.dp, GymColors.BorderSubtle),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Todavía no has finalizado entrenamientos. Completa una sesión para guardarla aquí automáticamente.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary,
                        modifier = Modifier.padding(16.dp)
                    )
                }
            }
        } else {
            items(history, key = { it.session.id }) { item ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                    border = BorderStroke(1.dp, GymColors.BorderSubtle),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = item.session.routineName,
                            style = MaterialTheme.typography.titleMedium,
                            color = GymColors.TextPrimary
                        )
                        Text(
                            text = "${dateFormat.format(Date(item.session.finishedAt))} · ${item.session.completedSetsCount} series · ${item.session.totalVolumeKg.toInt()} kg vol.",
                            style = MaterialTheme.typography.labelMedium,
                            color = GymColors.TextSecondary
                        )
                        Spacer(Modifier.height(8.dp))
                        HorizontalDivider(color = GymColors.BorderSubtle)
                        Spacer(Modifier.height(8.dp))

                        item.sets.groupBy { it.exerciseName }.forEach { (exerciseName, sets) ->
                            val maxSet = sets.maxByOrNull { it.actualWeight }
                            Text(
                                text = "$exerciseName: ${sets.size} series (máx ${maxSet?.actualWeight ?: 0.0} ${maxSet?.unit?.label ?: "kg"})",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextPrimary,
                                modifier = Modifier.padding(vertical = 2.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MaxWeightLineChart(
    points: List<ExerciseMaxWeightPoint>,
    modifier: Modifier = Modifier
) {
    Canvas(modifier = modifier) {
        if (points.isEmpty()) return@Canvas
        val minVal = (points.minOf { it.maxWeight } * 0.9).coerceAtLeast(0.0)
        val maxVal = (points.maxOf { it.maxWeight } * 1.1).coerceAtLeast(minVal + 1.0)
        val range = maxVal - minVal

        val stepX = if (points.size > 1) size.width / (points.size - 1) else size.width / 2f
        val path = Path()

        val coords = points.mapIndexed { idx, pt ->
            val x = if (points.size == 1) size.width / 2f else idx * stepX
            val normalizedY = ((pt.maxWeight - minVal) / range).toFloat()
            val y = size.height - (normalizedY * (size.height - 24f)) - 12f
            Offset(x, y)
        }

        coords.forEachIndexed { idx, offset ->
            if (idx == 0) path.moveTo(offset.x, offset.y)
            else path.lineTo(offset.x, offset.y)
        }

        drawPath(
            path = path,
            color = GymColors.VoltLime,
            style = Stroke(width = 5f, cap = StrokeCap.Round)
        )

        coords.forEach { offset ->
            drawCircle(
                color = GymColors.VoltLime,
                radius = 8f,
                center = offset
            )
            drawCircle(
                color = GymColors.Background,
                radius = 4f,
                center = offset
            )
        }
    }
}
