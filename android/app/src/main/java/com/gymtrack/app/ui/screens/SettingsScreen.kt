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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.gymtrack.app.BuildConfig
import com.gymtrack.app.data.local.UserPreferences
import com.gymtrack.app.data.model.WeightUnit
import com.gymtrack.app.data.update.GitHubReleaseInfo
import com.gymtrack.app.ui.theme.GymColors
import com.gymtrack.app.ui.viewmodel.UpdateUiState

@Composable
fun SettingsScreen(
    preferences: UserPreferences,
    updateState: UpdateUiState,
    onUpdateUnit: (WeightUnit) -> Unit,
    onToggleSound: (Boolean) -> Unit,
    onToggleVibration: (Boolean) -> Unit,
    onCheckUpdates: () -> Unit,
    onDownloadAndInstall: (GitHubReleaseInfo) -> Unit,
    onReopenOnboarding: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Ajustes",
                    style = MaterialTheme.typography.headlineMedium,
                    color = GymColors.TextPrimary
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "Preferencias de entrenamiento, alertas y actualizaciones.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = GymColors.TextSecondary
                )
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                border = BorderStroke(1.dp, GymColors.BorderSubtle),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Unidad de peso predeterminada", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        WeightUnit.entries.forEach { option ->
                            FilterChip(
                                selected = preferences.defaultUnit == option,
                                onClick = { onUpdateUnit(option) },
                                label = { Text(option.label.uppercase()) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = GymColors.VoltLime,
                                    selectedLabelColor = GymColors.TextOnAccent
                                )
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Alerta sonora", style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Reproducir tono al terminar el descanso",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextSecondary
                            )
                        }
                        Switch(
                            checked = preferences.soundAlertEnabled,
                            onCheckedChange = onToggleSound
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Vibración", style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Vibrar al finalizar el descanso",
                                style = MaterialTheme.typography.bodyMedium,
                                color = GymColors.TextSecondary
                            )
                        }
                        Switch(
                            checked = preferences.vibrationAlertEnabled,
                            onCheckedChange = onToggleVibration
                        )
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                border = BorderStroke(1.dp, GymColors.BorderSubtle),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Plan Personalizado", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "Vuelve a responder el cuestionario de bienvenida para ajustar tu propósito, días y equipo.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )
                    OutlinedButton(
                        onClick = onReopenOnboarding,
                        border = BorderStroke(1.dp, GymColors.VoltLime),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Rehacer cuestionario inicial",
                            color = GymColors.VoltLime,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = GymColors.Surface),
                border = BorderStroke(1.dp, GymColors.BorderSubtle),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Actualizaciones (GitHub Releases)", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "Versión instalada: v${BuildConfig.VERSION_NAME} (código ${BuildConfig.VERSION_CODE})",
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextSecondary
                    )

                    Button(
                        onClick = onCheckUpdates,
                        enabled = updateState !is UpdateUiState.Checking && updateState !is UpdateUiState.Downloading,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = GymColors.VoltLime,
                            contentColor = GymColors.TextOnAccent
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (updateState is UpdateUiState.Checking) "Buscando..." else "Buscar actualizaciones",
                            fontWeight = FontWeight.Bold
                        )
                    }

                    when (updateState) {
                        UpdateUiState.Idle -> Unit
                        UpdateUiState.Checking -> {
                            LinearProgressIndicator(
                                color = GymColors.VoltLime,
                                trackColor = GymColors.BorderSubtle,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        is UpdateUiState.UpToDate -> {
                            Text(
                                text = "Ya tienes la última versión (v${updateState.versionName}).",
                                color = GymColors.Success,
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                        is UpdateUiState.Available -> {
                            Text(
                                text = "Nueva versión disponible: ${updateState.release.tagName} (${updateState.release.assetName})",
                                color = GymColors.VoltLime,
                                style = MaterialTheme.typography.titleMedium
                            )
                            Text(
                                text = updateState.release.changelog,
                                color = GymColors.TextSecondary,
                                style = MaterialTheme.typography.bodyMedium
                            )
                            Button(
                                onClick = { onDownloadAndInstall(updateState.release) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = GymColors.EnergeticOrange,
                                    contentColor = GymColors.TextOnAccent
                                ),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text("Descargar e instalar APK", fontWeight = FontWeight.Bold)
                            }
                        }
                        is UpdateUiState.Downloading -> {
                            Text(
                                text = "Descargando ${updateState.release.assetName}: ${(updateState.progress * 100).toInt()}%",
                                color = GymColors.TextPrimary,
                                style = MaterialTheme.typography.bodyMedium
                            )
                            LinearProgressIndicator(
                                progress = { updateState.progress },
                                color = GymColors.EnergeticOrange,
                                trackColor = GymColors.BorderSubtle,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        is UpdateUiState.Error -> {
                            Text(
                                text = updateState.message,
                                color = GymColors.Danger,
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                    }
                }
            }
        }
    }
}
