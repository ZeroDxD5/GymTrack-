package com.gymtrack.app.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.gymtrack.app.data.model.AnimationType
import com.gymtrack.app.data.model.CatalogExerciseEntity
import com.gymtrack.app.ui.theme.GymColors

private data class StickPose(
    val head: Offset,
    val neck: Offset,
    val shoulder: Offset,
    val elbow: Offset,
    val hand: Offset,
    val hip: Offset,
    val knee: Offset,
    val ankle: Offset,
    val foot: Offset
)

private fun lerpOffset(a: Offset, b: Offset, t: Float): Offset = Offset(
    x = a.x + (b.x - a.x) * t,
    y = a.y + (b.y - a.y) * t
)

private fun lerpPose(a: StickPose, b: StickPose, t: Float): StickPose = StickPose(
    head = lerpOffset(a.head, b.head, t),
    neck = lerpOffset(a.neck, b.neck, t),
    shoulder = lerpOffset(a.shoulder, b.shoulder, t),
    elbow = lerpOffset(a.elbow, b.elbow, t),
    hand = lerpOffset(a.hand, b.hand, t),
    hip = lerpOffset(a.hip, b.hip, t),
    knee = lerpOffset(a.knee, b.knee, t),
    ankle = lerpOffset(a.ankle, b.ankle, t),
    foot = lerpOffset(a.foot, b.foot, t)
)

private fun posesFor(type: AnimationType): Pair<StickPose, StickPose> = when (type) {
    AnimationType.SQUAT -> {
        val start = StickPose(
            head = Offset(0.50f, 0.16f),
            neck = Offset(0.50f, 0.24f),
            shoulder = Offset(0.49f, 0.28f),
            elbow = Offset(0.56f, 0.40f),
            hand = Offset(0.64f, 0.42f),
            hip = Offset(0.48f, 0.50f),
            knee = Offset(0.52f, 0.68f),
            ankle = Offset(0.50f, 0.85f),
            foot = Offset(0.58f, 0.86f)
        )
        val end = StickPose(
            head = Offset(0.54f, 0.34f),
            neck = Offset(0.51f, 0.41f),
            shoulder = Offset(0.49f, 0.45f),
            elbow = Offset(0.59f, 0.50f),
            hand = Offset(0.70f, 0.48f),
            hip = Offset(0.38f, 0.65f),
            knee = Offset(0.59f, 0.66f),
            ankle = Offset(0.51f, 0.85f),
            foot = Offset(0.59f, 0.86f)
        )
        start to end
    }

    AnimationType.PRESS -> {
        val start = StickPose(
            head = Offset(0.24f, 0.60f),
            neck = Offset(0.31f, 0.62f),
            shoulder = Offset(0.36f, 0.62f),
            elbow = Offset(0.36f, 0.72f),
            hand = Offset(0.40f, 0.54f),
            hip = Offset(0.60f, 0.64f),
            knee = Offset(0.74f, 0.67f),
            ankle = Offset(0.75f, 0.85f),
            foot = Offset(0.81f, 0.86f)
        )
        val end = StickPose(
            head = Offset(0.24f, 0.60f),
            neck = Offset(0.31f, 0.62f),
            shoulder = Offset(0.36f, 0.62f),
            elbow = Offset(0.38f, 0.46f),
            hand = Offset(0.39f, 0.28f),
            hip = Offset(0.60f, 0.64f),
            knee = Offset(0.74f, 0.67f),
            ankle = Offset(0.75f, 0.85f),
            foot = Offset(0.81f, 0.86f)
        )
        start to end
    }

    AnimationType.HINGE -> {
        val start = StickPose(
            head = Offset(0.66f, 0.42f),
            neck = Offset(0.60f, 0.46f),
            shoulder = Offset(0.56f, 0.49f),
            elbow = Offset(0.59f, 0.64f),
            hand = Offset(0.61f, 0.78f),
            hip = Offset(0.35f, 0.55f),
            knee = Offset(0.52f, 0.70f),
            ankle = Offset(0.51f, 0.85f),
            foot = Offset(0.59f, 0.86f)
        )
        val end = StickPose(
            head = Offset(0.50f, 0.16f),
            neck = Offset(0.50f, 0.24f),
            shoulder = Offset(0.50f, 0.28f),
            elbow = Offset(0.53f, 0.42f),
            hand = Offset(0.55f, 0.56f),
            hip = Offset(0.49f, 0.51f),
            knee = Offset(0.51f, 0.69f),
            ankle = Offset(0.50f, 0.85f),
            foot = Offset(0.58f, 0.86f)
        )
        start to end
    }

    AnimationType.PULL -> {
        val start = StickPose(
            head = Offset(0.50f, 0.34f),
            neck = Offset(0.50f, 0.41f),
            shoulder = Offset(0.50f, 0.45f),
            elbow = Offset(0.50f, 0.28f),
            hand = Offset(0.50f, 0.14f),
            hip = Offset(0.49f, 0.64f),
            knee = Offset(0.51f, 0.77f),
            ankle = Offset(0.48f, 0.88f),
            foot = Offset(0.54f, 0.89f)
        )
        val end = StickPose(
            head = Offset(0.50f, 0.14f),
            neck = Offset(0.50f, 0.22f),
            shoulder = Offset(0.50f, 0.26f),
            elbow = Offset(0.41f, 0.32f),
            hand = Offset(0.50f, 0.14f),
            hip = Offset(0.49f, 0.47f),
            knee = Offset(0.51f, 0.63f),
            ankle = Offset(0.48f, 0.76f),
            foot = Offset(0.54f, 0.77f)
        )
        start to end
    }

    AnimationType.PLANK -> {
        val start = StickPose(
            head = Offset(0.24f, 0.54f),
            neck = Offset(0.30f, 0.57f),
            shoulder = Offset(0.34f, 0.59f),
            elbow = Offset(0.33f, 0.78f),
            hand = Offset(0.23f, 0.78f),
            hip = Offset(0.55f, 0.62f),
            knee = Offset(0.70f, 0.71f),
            ankle = Offset(0.82f, 0.78f),
            foot = Offset(0.84f, 0.85f)
        )
        val end = StickPose(
            head = Offset(0.24f, 0.52f),
            neck = Offset(0.30f, 0.55f),
            shoulder = Offset(0.34f, 0.57f),
            elbow = Offset(0.33f, 0.78f),
            hand = Offset(0.23f, 0.78f),
            hip = Offset(0.55f, 0.58f),
            knee = Offset(0.70f, 0.68f),
            ankle = Offset(0.82f, 0.78f),
            foot = Offset(0.84f, 0.85f)
        )
        start to end
    }

    AnimationType.POSTURE_RETRACT -> {
        val start = StickPose(
            head = Offset(0.59f, 0.22f),
            neck = Offset(0.53f, 0.28f),
            shoulder = Offset(0.52f, 0.34f),
            elbow = Offset(0.55f, 0.46f),
            hand = Offset(0.58f, 0.56f),
            hip = Offset(0.48f, 0.55f),
            knee = Offset(0.49f, 0.71f),
            ankle = Offset(0.49f, 0.85f),
            foot = Offset(0.56f, 0.86f)
        )
        val end = StickPose(
            head = Offset(0.48f, 0.18f),
            neck = Offset(0.48f, 0.25f),
            shoulder = Offset(0.47f, 0.31f),
            elbow = Offset(0.43f, 0.35f),
            hand = Offset(0.43f, 0.21f),
            hip = Offset(0.48f, 0.54f),
            knee = Offset(0.49f, 0.70f),
            ankle = Offset(0.49f, 0.85f),
            foot = Offset(0.56f, 0.86f)
        )
        start to end
    }

    AnimationType.KEGEL_PELVIC -> {
        val start = StickPose(
            head = Offset(0.22f, 0.73f),
            neck = Offset(0.28f, 0.76f),
            shoulder = Offset(0.33f, 0.78f),
            elbow = Offset(0.41f, 0.82f),
            hand = Offset(0.50f, 0.83f),
            hip = Offset(0.56f, 0.79f),
            knee = Offset(0.68f, 0.58f),
            ankle = Offset(0.77f, 0.84f),
            foot = Offset(0.83f, 0.85f)
        )
        val end = StickPose(
            head = Offset(0.22f, 0.73f),
            neck = Offset(0.28f, 0.76f),
            shoulder = Offset(0.33f, 0.78f),
            elbow = Offset(0.41f, 0.82f),
            hand = Offset(0.50f, 0.83f),
            hip = Offset(0.56f, 0.64f),
            knee = Offset(0.68f, 0.56f),
            ankle = Offset(0.77f, 0.84f),
            foot = Offset(0.83f, 0.85f)
        )
        start to end
    }

    AnimationType.BREATHING -> {
        val start = StickPose(
            head = Offset(0.48f, 0.22f),
            neck = Offset(0.48f, 0.29f),
            shoulder = Offset(0.48f, 0.34f),
            elbow = Offset(0.51f, 0.45f),
            hand = Offset(0.55f, 0.50f),
            hip = Offset(0.48f, 0.62f),
            knee = Offset(0.62f, 0.74f),
            ankle = Offset(0.53f, 0.84f),
            foot = Offset(0.58f, 0.85f)
        )
        val end = StickPose(
            head = Offset(0.48f, 0.20f),
            neck = Offset(0.48f, 0.27f),
            shoulder = Offset(0.48f, 0.32f),
            elbow = Offset(0.52f, 0.44f),
            hand = Offset(0.58f, 0.50f),
            hip = Offset(0.48f, 0.62f),
            knee = Offset(0.62f, 0.74f),
            ankle = Offset(0.53f, 0.84f),
            foot = Offset(0.58f, 0.85f)
        )
        start to end
    }

    AnimationType.STRETCH_MOBILITY -> {
        val start = StickPose(
            head = Offset(0.48f, 0.22f),
            neck = Offset(0.48f, 0.29f),
            shoulder = Offset(0.48f, 0.34f),
            elbow = Offset(0.55f, 0.37f),
            hand = Offset(0.63f, 0.38f),
            hip = Offset(0.47f, 0.56f),
            knee = Offset(0.52f, 0.72f),
            ankle = Offset(0.50f, 0.85f),
            foot = Offset(0.58f, 0.86f)
        )
        val end = StickPose(
            head = Offset(0.60f, 0.24f),
            neck = Offset(0.57f, 0.30f),
            shoulder = Offset(0.55f, 0.35f),
            elbow = Offset(0.44f, 0.34f),
            hand = Offset(0.36f, 0.32f),
            hip = Offset(0.46f, 0.56f),
            knee = Offset(0.59f, 0.71f),
            ankle = Offset(0.57f, 0.85f),
            foot = Offset(0.64f, 0.86f)
        )
        start to end
    }
}

@Composable
fun ExerciseStepAnimatorCanvas(
    animationType: AnimationType,
    modifier: Modifier = Modifier
) {
    var isPlaying by remember(animationType) { mutableStateOf(true) }
    var selectedStep by remember(animationType) { mutableIntStateOf(1) }

    val transition = rememberInfiniteTransition(label = "exerciseStepLoop")
    val loopProgress by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "exerciseLoopFloat"
    )
    val manualProgress by animateFloatAsState(
        targetValue = if (selectedStep == 1) 0f else 1f,
        animationSpec = tween(durationMillis = 420, easing = FastOutSlowInEasing),
        label = "exerciseManualFloat"
    )

    val t = if (isPlaying) loopProgress else manualProgress
    val activeStepLabel = if (t < 0.5f) "Paso 1 · Posición inicial" else "Paso 2 · Ejecución"

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(Color(0xFF0E1217), RoundedCornerShape(12.dp))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = activeStepLabel,
                style = MaterialTheme.typography.labelMedium,
                color = if (t < 0.5f) GymColors.TextSecondary else GymColors.VoltLime,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = if (isPlaying) "Animación activa" else "Vista manual",
                style = MaterialTheme.typography.labelMedium,
                color = GymColors.TextSecondary
            )
        }

        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(176.dp)
        ) {
            val w = size.width
            val h = size.height
            fun toPx(rel: Offset): Offset = Offset(rel.x * w, rel.y * h)

            // Suelo base
            drawLine(
                color = Color(0xFF28303D),
                start = Offset(w * 0.08f, h * 0.87f),
                end = Offset(w * 0.92f, h * 0.87f),
                strokeWidth = 3f,
                cap = StrokeCap.Round
            )

            // Cues de aparato o referencia
            when (animationType) {
                AnimationType.PRESS -> {
                    // Banco horizontal
                    drawLine(
                        color = Color(0xFF3E4859),
                        start = Offset(w * 0.22f, h * 0.67f),
                        end = Offset(w * 0.68f, h * 0.67f),
                        strokeWidth = 8f,
                        cap = StrokeCap.Round
                    )
                    drawLine(
                        color = Color(0xFF2A3240),
                        start = Offset(w * 0.28f, h * 0.67f),
                        end = Offset(w * 0.28f, h * 0.87f),
                        strokeWidth = 5f
                    )
                    drawLine(
                        color = Color(0xFF2A3240),
                        start = Offset(w * 0.62f, h * 0.67f),
                        end = Offset(w * 0.62f, h * 0.87f),
                        strokeWidth = 5f
                    )
                }

                AnimationType.PULL -> {
                    // Barra superior
                    drawLine(
                        color = GymColors.EnergeticOrange,
                        start = Offset(w * 0.30f, h * 0.14f),
                        end = Offset(w * 0.70f, h * 0.14f),
                        strokeWidth = 7f,
                        cap = StrokeCap.Round
                    )
                }

                AnimationType.POSTURE_RETRACT -> {
                    // Línea vertical de pared / alineación postural
                    drawLine(
                        color = Color(0xFF3A4454),
                        start = Offset(w * 0.42f, h * 0.10f),
                        end = Offset(w * 0.42f, h * 0.87f),
                        strokeWidth = 4f,
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
                    )
                }

                else -> Unit
            }

            val (startPose, endPose) = posesFor(animationType)
            val current = lerpPose(startPose, endPose, t)

            val headPx = toPx(current.head)
            val neckPx = toPx(current.neck)
            val shoulderPx = toPx(current.shoulder)
            val elbowPx = toPx(current.elbow)
            val handPx = toPx(current.hand)
            val hipPx = toPx(current.hip)
            val kneePx = toPx(current.knee)
            val anklePx = toPx(current.ankle)
            val footPx = toPx(current.foot)

            // Indicadores especiales de respiración o suelo pélvico
            if (animationType == AnimationType.BREATHING) {
                val chestCenter = Offset(shoulderPx.x + w * 0.03f, (shoulderPx.y + hipPx.y) * 0.52f)
                val radius = (12f + 16f * t)
                drawCircle(
                    color = GymColors.VoltLime.copy(alpha = 0.25f),
                    radius = radius,
                    center = chestCenter
                )
                drawCircle(
                    color = GymColors.VoltLime,
                    radius = radius,
                    center = chestCenter,
                    style = Stroke(width = 3f)
                )
            } else if (animationType == AnimationType.KEGEL_PELVIC) {
                val pulseRadius = 10f + 12f * t
                drawCircle(
                    color = GymColors.VoltLime.copy(alpha = 0.28f + 0.30f * t),
                    radius = pulseRadius,
                    center = hipPx
                )
                drawCircle(
                    color = GymColors.VoltLime,
                    radius = pulseRadius,
                    center = hipPx,
                    style = Stroke(width = 3f)
                )
            }

            val limbColor = Color(0xFFE8EEF5)
            val accentJointColor = if (t >= 0.45f) GymColors.VoltLime else GymColors.EnergeticOrange

            // Pierna trasera sombra sutil para profundidad
            drawLimb(hipPx + Offset(-4f, 2f), kneePx + Offset(-6f, 2f), Color(0xFF4B5565), 7f)
            drawLimb(kneePx + Offset(-6f, 2f), anklePx + Offset(-6f, 2f), Color(0xFF4B5565), 6f)

            // Pierna principal
            drawLimb(hipPx, kneePx, limbColor, 9f)
            drawLimb(kneePx, anklePx, limbColor, 8f)
            drawLimb(anklePx, footPx, limbColor, 7f)

            // Columna / torso
            drawLimb(hipPx, shoulderPx, limbColor, 10f)
            drawLimb(shoulderPx, neckPx, limbColor, 8f)

            // Brazo
            drawLimb(shoulderPx, elbowPx, accentJointColor, 8f)
            drawLimb(elbowPx, handPx, accentJointColor, 7f)

            // Cabeza
            drawCircle(
                color = limbColor,
                radius = h * 0.065f,
                center = headPx
            )
            drawCircle(
                color = Color(0xFF0E1217),
                radius = h * 0.065f,
                center = headPx,
                style = Stroke(width = 2.5f)
            )

            // Puntos articulares
            listOf(shoulderPx, elbowPx, hipPx, kneePx, anklePx).forEach { joint ->
                drawCircle(
                    color = accentJointColor,
                    radius = 5.5f,
                    center = joint
                )
            }

            // Disco/carga visual en Squat / Press / Hinge
            if (animationType == AnimationType.SQUAT || animationType == AnimationType.PRESS || animationType == AnimationType.HINGE) {
                drawCircle(
                    color = GymColors.VoltLime,
                    radius = 8.5f,
                    center = handPx
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Button(
                onClick = { isPlaying = !isPlaying },
                colors = ButtonDefaults.buttonColors(
                    containerColor = GymColors.VoltLime,
                    contentColor = GymColors.TextOnAccent
                ),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
            ) {
                Icon(
                    imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                    contentDescription = if (isPlaying) "Pausar" else "Reproducir",
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    text = if (isPlaying) "Pausar" else "Play",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold
                )
            }

            OutlinedButton(
                onClick = {
                    isPlaying = false
                    selectedStep = 1
                },
                border = BorderStroke(
                    1.dp,
                    if (!isPlaying && selectedStep == 1) GymColors.VoltLime else GymColors.BorderSubtle
                ),
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Paso 1",
                    style = MaterialTheme.typography.labelMedium,
                    color = if (!isPlaying && selectedStep == 1) GymColors.VoltLime else GymColors.TextPrimary
                )
            }

            OutlinedButton(
                onClick = {
                    isPlaying = false
                    selectedStep = 2
                },
                border = BorderStroke(
                    1.dp,
                    if (!isPlaying && selectedStep == 2) GymColors.VoltLime else GymColors.BorderSubtle
                ),
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Paso 2",
                    style = MaterialTheme.typography.labelMedium,
                    color = if (!isPlaying && selectedStep == 2) GymColors.VoltLime else GymColors.TextPrimary
                )
            }
        }
    }
}

private fun DrawScope.drawLimb(
    start: Offset,
    end: Offset,
    color: Color,
    strokeWidth: Float
) {
    drawLine(
        color = color,
        start = start,
        end = end,
        strokeWidth = strokeWidth,
        cap = StrokeCap.Round
    )
}

@Composable
fun HowToStepByStepSection(
    exercise: CatalogExerciseEntity,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Text(
            text = "Cómo hacerlo (Paso a paso)",
            style = MaterialTheme.typography.titleMedium,
            color = GymColors.TextPrimary,
            fontWeight = FontWeight.Bold
        )

        ExerciseStepAnimatorCanvas(animationType = exercise.animationType)

        StepRow(number = 1, description = exercise.step1Instruction)
        StepRow(number = 2, description = exercise.step2Instruction)
        StepRow(number = 3, description = exercise.step3Instruction)

        Card(
            colors = CardDefaults.cardColors(containerColor = Color(0xFF1D1510)),
            border = BorderStroke(1.dp, GymColors.EnergeticOrange.copy(alpha = 0.55f)),
            shape = RoundedCornerShape(10.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(10.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.Top
            ) {
                Icon(
                    imageVector = Icons.Default.WarningAmber,
                    contentDescription = null,
                    tint = GymColors.EnergeticOrange,
                    modifier = Modifier.size(18.dp)
                )
                Column {
                    Text(
                        text = "Errores comunes a evitar",
                        style = MaterialTheme.typography.labelMedium,
                        color = GymColors.EnergeticOrange,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = exercise.commonMistakes,
                        style = MaterialTheme.typography.bodyMedium,
                        color = GymColors.TextPrimary
                    )
                }
            }
        }
    }
}

@Composable
private fun StepRow(number: Int, description: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.Top
    ) {
        Box(
            modifier = Modifier
                .background(GymColors.VoltLime, RoundedCornerShape(6.dp))
                .padding(horizontal = 8.dp, vertical = 3.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "Paso $number",
                style = MaterialTheme.typography.labelMedium,
                color = GymColors.TextOnAccent,
                fontWeight = FontWeight.Bold
            )
        }
        Text(
            text = description,
            style = MaterialTheme.typography.bodyMedium,
            color = GymColors.TextPrimary,
            modifier = Modifier.weight(1f)
        )
    }
}
