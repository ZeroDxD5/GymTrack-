package com.gymtrack.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object GymColors {
    val Background = Color(0xFF0B0D10)
    val Surface = Color(0xFF151920)
    val SurfaceElevated = Color(0xFF1D222B)
    val BorderSubtle = Color(0xFF282F3B)
    val VoltLime = Color(0xFFC4F82A)
    val VoltLimeDim = Color(0xFF9BC81A)
    val EnergeticOrange = Color(0xFFFF7A2F)
    val TextPrimary = Color(0xFFF4F6F8)
    val TextSecondary = Color(0xFFA0AAB8)
    val TextOnAccent = Color(0xFF0B0D10)
    val Danger = Color(0xFFFF5C5C)
    val Success = Color(0xFF34D399)
}

private val GymTrackDarkColorScheme = darkColorScheme(
    primary = GymColors.VoltLime,
    onPrimary = GymColors.TextOnAccent,
    secondary = GymColors.EnergeticOrange,
    onSecondary = GymColors.TextOnAccent,
    background = GymColors.Background,
    onBackground = GymColors.TextPrimary,
    surface = GymColors.Surface,
    onSurface = GymColors.TextPrimary,
    surfaceVariant = GymColors.SurfaceElevated,
    onSurfaceVariant = GymColors.TextSecondary,
    outline = GymColors.BorderSubtle,
    error = GymColors.Danger,
    onError = GymColors.TextPrimary
)

private val GymTrackTypography = Typography(
    headlineMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        color = GymColors.TextPrimary
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        color = GymColors.TextPrimary
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        color = GymColors.TextPrimary
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = GymColors.TextPrimary
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        color = GymColors.TextSecondary
    )
)

@Composable
fun GymTrackTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = GymTrackDarkColorScheme,
        typography = GymTrackTypography,
        content = content
    )
}
