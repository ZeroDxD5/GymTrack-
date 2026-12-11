package com.gymtrack.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.MuscleGroup
import com.gymtrack.app.ui.theme.GymColors

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MuscleMapCanvas(
    primaryMuscles: List<MuscleGroup>,
    secondaryMuscles: List<MuscleGroup>,
    modifier: Modifier = Modifier
) {
    val primarySet = primaryMuscles.toSet()
    val secondarySet = secondaryMuscles.toSet()

    fun colorFor(group: MuscleGroup, fallback: Color = Color(0xFF252C38)): Color = when {
        group in primarySet -> GymColors.VoltLime
        group in secondarySet -> GymColors.EnergeticOrange
        else -> fallback
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(Color(0xFF0F1319), RoundedCornerShape(16.dp))
            .border(1.dp, GymColors.BorderSubtle, RoundedCornerShape(16.dp))
            .padding(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "Vista Frontal",
                    style = MaterialTheme.typography.labelMedium,
                    color = GymColors.TextSecondary
                )
                Spacer(Modifier.height(6.dp))
                Canvas(modifier = Modifier.size(width = 132.dp, height = 220.dp)) {
                    drawFrontBody { colorFor(it) }
                }
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "Vista Trasera",
                    style = MaterialTheme.typography.labelMedium,
                    color = GymColors.TextSecondary
                )
                Spacer(Modifier.height(6.dp))
                Canvas(modifier = Modifier.size(width = 132.dp, height = 220.dp)) {
                    drawBackBody { colorFor(it) }
                }
            }
        }

        Spacer(Modifier.height(10.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically
        ) {
            LegendDot(color = GymColors.VoltLime, label = "Principal")
            LegendDot(color = GymColors.EnergeticOrange, label = "Secundario")
        }

        if (primaryMuscles.isNotEmpty() || secondaryMuscles.isNotEmpty()) {
            Spacer(Modifier.height(8.dp))
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                primaryMuscles.forEach { m ->
                    Text(
                        text = "• ${m.label}",
                        style = MaterialTheme.typography.labelMedium,
                        color = GymColors.VoltLime,
                        fontWeight = FontWeight.Bold
                    )
                }
                secondaryMuscles.forEach { m ->
                    Text(
                        text = "• ${m.label}",
                        style = MaterialTheme.typography.labelMedium,
                        color = GymColors.EnergeticOrange
                    )
                }
            }
        }
    }
}

@Composable
private fun LegendDot(color: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .background(color, CircleShape)
        )
        Spacer(Modifier.width(6.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            color = GymColors.TextSecondary
        )
    }
}

private fun DrawScope.drawFrontBody(colorFor: (MuscleGroup) -> Color) {
    val w = size.width
    val h = size.height
    val cx = w / 2f
    val outlineColor = Color(0xFF3A4354)
    val baseBody = Color(0xFF1D232E)

    // Cabeza
    drawCircle(
        color = baseBody,
        radius = w * 0.11f,
        center = Offset(cx, h * 0.08f)
    )
    drawCircle(
        color = outlineColor,
        radius = w * 0.11f,
        center = Offset(cx, h * 0.08f),
        style = Stroke(width = 2f)
    )

    // Cuello y zona submentoniana (papada / postura cervical)
    drawRoundRect(
        color = colorFor(MuscleGroup.NECK_JAW),
        topLeft = Offset(cx - w * 0.055f, h * 0.135f),
        size = Size(w * 0.11f, h * 0.055f),
        cornerRadius = CornerRadius(8f, 8f)
    )

    // Torso base
    drawRoundRect(
        color = baseBody,
        topLeft = Offset(cx - w * 0.19f, h * 0.19f),
        size = Size(w * 0.38f, h * 0.31f),
        cornerRadius = CornerRadius(18f, 18f)
    )

    // Hombros (Deltoides)
    drawOval(
        color = colorFor(MuscleGroup.SHOULDERS),
        topLeft = Offset(cx - w * 0.27f, h * 0.185f),
        size = Size(w * 0.11f, h * 0.085f)
    )
    drawOval(
        color = colorFor(MuscleGroup.SHOULDERS),
        topLeft = Offset(cx + w * 0.16f, h * 0.185f),
        size = Size(w * 0.11f, h * 0.085f)
    )

    // Pectorales
    drawRoundRect(
        color = colorFor(MuscleGroup.CHEST),
        topLeft = Offset(cx - w * 0.16f, h * 0.21f),
        size = Size(w * 0.145f, h * 0.085f),
        cornerRadius = CornerRadius(10f, 10f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.CHEST),
        topLeft = Offset(cx + w * 0.015f, h * 0.21f),
        size = Size(w * 0.145f, h * 0.085f),
        cornerRadius = CornerRadius(10f, 10f)
    )

    // Bíceps + Antebrazos
    drawRoundRect(
        color = colorFor(MuscleGroup.BICEPS),
        topLeft = Offset(cx - w * 0.295f, h * 0.27f),
        size = Size(w * 0.085f, h * 0.12f),
        cornerRadius = CornerRadius(12f, 12f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.BICEPS),
        topLeft = Offset(cx + w * 0.21f, h * 0.27f),
        size = Size(w * 0.085f, h * 0.12f),
        cornerRadius = CornerRadius(12f, 12f)
    )
    drawRoundRect(
        color = baseBody,
        topLeft = Offset(cx - w * 0.305f, h * 0.395f),
        size = Size(w * 0.07f, h * 0.125f),
        cornerRadius = CornerRadius(10f, 10f)
    )
    drawRoundRect(
        color = baseBody,
        topLeft = Offset(cx + w * 0.235f, h * 0.395f),
        size = Size(w * 0.07f, h * 0.125f),
        cornerRadius = CornerRadius(10f, 10f)
    )

    // Abdomen / Core / Diafragma
    drawRoundRect(
        color = colorFor(MuscleGroup.CORE),
        topLeft = Offset(cx - w * 0.115f, h * 0.31f),
        size = Size(w * 0.23f, h * 0.14f),
        cornerRadius = CornerRadius(10f, 10f)
    )

    // Cadera / Flexores de cadera
    drawRoundRect(
        color = colorFor(MuscleGroup.HIPS_FLEXORS),
        topLeft = Offset(cx - w * 0.18f, h * 0.455f),
        size = Size(w * 0.09f, h * 0.055f),
        cornerRadius = CornerRadius(8f, 8f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.HIPS_FLEXORS),
        topLeft = Offset(cx + w * 0.09f, h * 0.455f),
        size = Size(w * 0.09f, h * 0.055f),
        cornerRadius = CornerRadius(8f, 8f)
    )

    // Suelo pélvico (zona central pélvica)
    drawOval(
        color = colorFor(MuscleGroup.PELVIC_FLOOR),
        topLeft = Offset(cx - w * 0.07f, h * 0.465f),
        size = Size(w * 0.14f, h * 0.055f)
    )

    // Cuádriceps
    drawRoundRect(
        color = colorFor(MuscleGroup.QUADS),
        topLeft = Offset(cx - w * 0.175f, h * 0.525f),
        size = Size(w * 0.135f, h * 0.205f),
        cornerRadius = CornerRadius(16f, 16f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.QUADS),
        topLeft = Offset(cx + w * 0.04f, h * 0.525f),
        size = Size(w * 0.135f, h * 0.205f),
        cornerRadius = CornerRadius(16f, 16f)
    )

    // Pantorrillas frontales
    drawRoundRect(
        color = colorFor(MuscleGroup.CALVES),
        topLeft = Offset(cx - w * 0.155f, h * 0.745f),
        size = Size(w * 0.1f, h * 0.19f),
        cornerRadius = CornerRadius(14f, 14f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.CALVES),
        topLeft = Offset(cx + w * 0.055f, h * 0.745f),
        size = Size(w * 0.1f, h * 0.19f),
        cornerRadius = CornerRadius(14f, 14f)
    )
}

private fun DrawScope.drawBackBody(colorFor: (MuscleGroup) -> Color) {
    val w = size.width
    val h = size.height
    val cx = w / 2f
    val outlineColor = Color(0xFF3A4354)
    val baseBody = Color(0xFF1D232E)

    // Cabeza trasera
    drawCircle(
        color = baseBody,
        radius = w * 0.11f,
        center = Offset(cx, h * 0.08f)
    )
    drawCircle(
        color = outlineColor,
        radius = w * 0.11f,
        center = Offset(cx, h * 0.08f),
        style = Stroke(width = 2f)
    )

    // Cervical posterior
    drawRoundRect(
        color = colorFor(MuscleGroup.NECK_JAW),
        topLeft = Offset(cx - w * 0.05f, h * 0.135f),
        size = Size(w * 0.1f, h * 0.055f),
        cornerRadius = CornerRadius(8f, 8f)
    )

    // Hombros posteriores
    drawOval(
        color = colorFor(MuscleGroup.SHOULDERS),
        topLeft = Offset(cx - w * 0.27f, h * 0.185f),
        size = Size(w * 0.11f, h * 0.085f)
    )
    drawOval(
        color = colorFor(MuscleGroup.SHOULDERS),
        topLeft = Offset(cx + w * 0.16f, h * 0.185f),
        size = Size(w * 0.11f, h * 0.085f)
    )

    // Espalda alta y dorsales
    drawRoundRect(
        color = colorFor(MuscleGroup.BACK),
        topLeft = Offset(cx - w * 0.175f, h * 0.20f),
        size = Size(w * 0.35f, h * 0.18f),
        cornerRadius = CornerRadius(14f, 14f)
    )

    // Zona lumbar / core posterior
    drawRoundRect(
        color = colorFor(MuscleGroup.CORE),
        topLeft = Offset(cx - w * 0.11f, h * 0.385f),
        size = Size(w * 0.22f, h * 0.06f),
        cornerRadius = CornerRadius(8f, 8f)
    )

    // Tríceps + Antebrazos
    drawRoundRect(
        color = colorFor(MuscleGroup.TRICEPS),
        topLeft = Offset(cx - w * 0.295f, h * 0.27f),
        size = Size(w * 0.085f, h * 0.12f),
        cornerRadius = CornerRadius(12f, 12f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.TRICEPS),
        topLeft = Offset(cx + w * 0.21f, h * 0.27f),
        size = Size(w * 0.085f, h * 0.12f),
        cornerRadius = CornerRadius(12f, 12f)
    )
    drawRoundRect(
        color = baseBody,
        topLeft = Offset(cx - w * 0.305f, h * 0.395f),
        size = Size(w * 0.07f, h * 0.125f),
        cornerRadius = CornerRadius(10f, 10f)
    )
    drawRoundRect(
        color = baseBody,
        topLeft = Offset(cx + w * 0.235f, h * 0.395f),
        size = Size(w * 0.07f, h * 0.125f),
        cornerRadius = CornerRadius(10f, 10f)
    )

    // Glúteos
    drawRoundRect(
        color = colorFor(MuscleGroup.GLUTES),
        topLeft = Offset(cx - w * 0.175f, h * 0.45f),
        size = Size(w * 0.16f, h * 0.095f),
        cornerRadius = CornerRadius(16f, 16f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.GLUTES),
        topLeft = Offset(cx + w * 0.015f, h * 0.45f),
        size = Size(w * 0.16f, h * 0.095f),
        cornerRadius = CornerRadius(16f, 16f)
    )

    // Isquiotibiales
    drawRoundRect(
        color = colorFor(MuscleGroup.HAMSTRINGS),
        topLeft = Offset(cx - w * 0.17f, h * 0.555f),
        size = Size(w * 0.13f, h * 0.175f),
        cornerRadius = CornerRadius(14f, 14f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.HAMSTRINGS),
        topLeft = Offset(cx + w * 0.04f, h * 0.555f),
        size = Size(w * 0.13f, h * 0.175f),
        cornerRadius = CornerRadius(14f, 14f)
    )

    // Gemelos
    drawRoundRect(
        color = colorFor(MuscleGroup.CALVES),
        topLeft = Offset(cx - w * 0.155f, h * 0.745f),
        size = Size(w * 0.1f, h * 0.19f),
        cornerRadius = CornerRadius(14f, 14f)
    )
    drawRoundRect(
        color = colorFor(MuscleGroup.CALVES),
        topLeft = Offset(cx + w * 0.055f, h * 0.745f),
        size = Size(w * 0.1f, h * 0.19f),
        cornerRadius = CornerRadius(14f, 14f)
    )
}
