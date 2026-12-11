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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.DifficultyLevel
import com.gymtrack.app.data.model.EquipmentType
import com.gymtrack.app.data.model.TrainingGoal
import com.gymtrack.app.ui.theme.GymColors

@Composable
fun OnboardingScreen(
    onCompleteWithPlan: (TrainingGoal, Int, EquipmentType, DifficultyLevel) -> Unit,
    onSkip: () -> Unit
) {
    var selectedGoal by remember { mutableStateOf(TrainingGoal.HIPERTROFIA) }
    var daysPerWeek by remember { mutableIntStateOf(3) }
    var selectedEquipment by remember { mutableStateOf(EquipmentType.GIMNASIO) }
    var selectedDifficulty by remember { mutableStateOf(DifficultyLevel.NORMAL) }

    Scaffold(
        containerColor = GymColors.Background
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 20.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Bienvenido a GymTrack",
                        style = MaterialTheme.typography.labelMedium,
                        color = GymColors.VoltLime,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Configura tu plan ideal",
                        style = MaterialTheme.typography.headlineMedium,
                        color = GymColors.TextPrimary
                    )
                }
                TextButton(onClick = onSkip) {
                    Text("Omitir", color = GymColors.TextSecondary)
                }
            }

            Text(
                text = "Responde 4 preguntas rápidas para crear tus rutinas semanales al instante.",
                style = MaterialTheme.typography.bodyMedium,
                color = GymColors.TextSecondary
            )

            // 1. Propósito principal
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "1. ¿Cuál es tu propósito principal?",
                    style = MaterialTheme.typography.titleMedium,
                    color = GymColors.TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                TrainingGoal.entries.forEach { goal ->
                    val isSelected = selectedGoal == goal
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
                            .clickable { selectedGoal = goal }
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
                                    text = goal.label,
                                    style = MaterialTheme.typography.titleSmall,
                                    color = if (isSelected) GymColors.VoltLime else GymColors.TextPrimary,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = goal.subtitle,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = GymColors.TextSecondary
                                )
                            }
                            if (isSelected) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = GymColors.VoltLime
                                )
                            }
                        }
                    }
                }
            }

            // 2. Días por semana
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "2. ¿Cuántos días a la semana quieres entrenar?",
                    style = MaterialTheme.typography.titleMedium,
                    color = GymColors.TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(2, 3, 4, 5).forEach { days ->
                        val selected = daysPerWeek == days
                        FilterChip(
                            selected = selected,
                            onClick = { daysPerWeek = days },
                            label = { Text("$days días", maxLines = 1, softWrap = false) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent,
                                containerColor = GymColors.Surface,
                                labelColor = GymColors.TextPrimary
                            )
                        )
                    }
                }
            }

            // 3. Lugar / equipamiento
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "3. ¿Dónde vas a entrenar?",
                    style = MaterialTheme.typography.titleMedium,
                    color = GymColors.TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                EquipmentType.entries.forEach { eq ->
                    val isSelected = selectedEquipment == eq
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (isSelected) GymColors.SurfaceElevated else GymColors.Surface
                        ),
                        border = BorderStroke(
                            1.dp,
                            if (isSelected) GymColors.VoltLime else GymColors.BorderSubtle
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { selectedEquipment = eq }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = eq.label,
                                style = MaterialTheme.typography.titleSmall,
                                color = if (isSelected) GymColors.VoltLime else GymColors.TextPrimary,
                                fontWeight = FontWeight.Bold
                            )
                            if (isSelected) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = GymColors.VoltLime
                                )
                            }
                        }
                    }
                }
            }

            // 4. Nivel de experiencia
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "4. Nivel de experiencia",
                    style = MaterialTheme.typography.titleMedium,
                    color = GymColors.TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    DifficultyLevel.entries.forEach { diff ->
                        val selected = selectedDifficulty == diff
                        FilterChip(
                            selected = selected,
                            onClick = { selectedDifficulty = diff },
                            label = { Text(diff.label, maxLines = 1, softWrap = false) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = GymColors.VoltLime,
                                selectedLabelColor = GymColors.TextOnAccent,
                                containerColor = GymColors.Surface,
                                labelColor = GymColors.TextPrimary
                            )
                        )
                    }
                }
                Text(
                    text = selectedDifficulty.description,
                    style = MaterialTheme.typography.bodySmall,
                    color = GymColors.TextSecondary
                )
            }

            Spacer(Modifier.height(4.dp))

            Button(
                onClick = {
                    onCompleteWithPlan(
                        selectedGoal,
                        daysPerWeek,
                        selectedEquipment,
                        selectedDifficulty
                    )
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                ),
                shape = RoundedCornerShape(14.dp),
                contentPadding = PaddingValues(vertical = 14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.AutoAwesome, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(
                    text = "Crear mi rutina ($daysPerWeek días)",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }

            TextButton(
                onClick = onSkip,
                modifier = Modifier.align(Alignment.CenterHorizontally)
            ) {
                Text(
                    text = "Omitir y configurar manualmente",
                    color = GymColors.TextSecondary
                )
            }
        }
    }
}
