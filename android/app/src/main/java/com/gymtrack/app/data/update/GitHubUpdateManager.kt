package com.gymtrack.app.data.update

import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.media.ToneGenerator
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.Settings
import androidx.core.content.FileProvider
import com.gymtrack.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.TimeUnit

data class GitHubReleaseInfo(
    val tagName: String,
    val versionClean: String,
    val releaseName: String,
    val changelog: String,
    val assetName: String,
    val downloadUrl: String,
    val assetSizeBytes: Long,
    val isUpdateAvailable: Boolean
)

sealed interface UpdateCheckResult {
    data class Success(val release: GitHubReleaseInfo) : UpdateCheckResult
    data class UpToDate(val currentVersion: String) : UpdateCheckResult
    data class Error(val message: String) : UpdateCheckResult
}

class GitHubUpdateManager(private val context: Context) {

    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .followRedirects(true)
        .build()

    suspend fun checkLatestRelease(
        releaseUrl: String = BuildConfig.APP_RELEASE_URL
    ): UpdateCheckResult = withContext(Dispatchers.IO) {
        if (releaseUrl.isBlank()) {
            return@withContext UpdateCheckResult.Error(
                "APP_RELEASE_URL no está configurado en las variables de entorno de compilación."
            )
        }

        val request = Request.Builder()
            .url(releaseUrl)
            .get()
            .header("Accept", "application/vnd.github+json")
            .header("User-Agent", "Android-App")
            .build()

        runCatching {
            httpClient.newCall(request).execute().use { response ->
                if (!response.isSuccessful) {
                    return@withContext UpdateCheckResult.Error(
                        "Error HTTP ${response.code} al consultar GitHub Releases."
                    )
                }

                val body = response.body?.string().orEmpty()
                val json = JSONObject(body)
                val tagName = json.optString("tag_name", "")
                val cleanRemoteVersion = tagName.removePrefix("v").removePrefix("V").trim()
                val releaseName = json.optString("name", tagName)
                val changelog = json.optString("body", "Sin notas de versión.")
                val assets = json.optJSONArray("assets")

                var apkName = ""
                var apkDownloadUrl = ""
                var apkSize = 0L

                if (assets != null) {
                    for (i in 0 until assets.length()) {
                        val asset = assets.getJSONObject(i)
                        val name = asset.optString("name", "")
                        if (name.endsWith(".apk", ignoreCase = true)) {
                            apkName = name
                            apkDownloadUrl = asset.optString("browser_download_url", "")
                            apkSize = asset.optLong("size", 0L)
                            break
                        }
                    }
                }

                val hasUpdate = isRemoteNewer(
                    remote = cleanRemoteVersion,
                    local = BuildConfig.VERSION_NAME
                )

                if (!hasUpdate) {
                    return@withContext UpdateCheckResult.UpToDate(BuildConfig.VERSION_NAME)
                }

                if (apkDownloadUrl.isBlank()) {
                    return@withContext UpdateCheckResult.Error(
                        "Se encontró la versión $tagName pero no contiene ningún archivo .apk adjunto."
                    )
                }

                UpdateCheckResult.Success(
                    GitHubReleaseInfo(
                        tagName = tagName,
                        versionClean = cleanRemoteVersion,
                        releaseName = releaseName,
                        changelog = changelog,
                        assetName = apkName,
                        downloadUrl = apkDownloadUrl,
                        assetSizeBytes = apkSize,
                        isUpdateAvailable = true
                    )
                )
            }
        }.getOrElse { ex ->
            UpdateCheckResult.Error(ex.localizedMessage ?: "Error de conexión al buscar actualizaciones.")
        }
    }

    suspend fun downloadAndInstallApk(
        release: GitHubReleaseInfo,
        onProgress: (Float) -> Unit
    ): Result<File> = withContext(Dispatchers.IO) {
        runCatching {
            val request = Request.Builder()
                .url(release.downloadUrl)
                .get()
                .build()

            httpClient.newCall(request).execute().use { response ->
                if (!response.isSuccessful) {
                    error("Error HTTP ${response.code} al descargar el APK.")
                }

                val body = response.body ?: error("Respuesta vacía al descargar el APK.")
                val totalBytes = body.contentLength().takeIf { it > 0 } ?: release.assetSizeBytes

                val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
                updatesDir.listFiles()?.forEach { it.delete() }
                val targetFile = File(updatesDir, release.assetName.ifBlank { "gymtrack-update.apk" })

                body.byteStream().use { input ->
                    FileOutputStream(targetFile).use { output ->
                        val buffer = ByteArray(8 * 1024)
                        var bytesCopied = 0L
                        while (true) {
                            val read = input.read(buffer)
                            if (read == -1) break
                            output.write(buffer, 0, read)
                            bytesCopied += read
                            if (totalBytes > 0) {
                                withContext(Dispatchers.Main) {
                                    onProgress((bytesCopied.toFloat() / totalBytes.toFloat()).coerceIn(0f, 1f))
                                }
                            }
                        }
                        output.flush()
                    }
                }

                withContext(Dispatchers.Main) {
                    onProgress(1f)
                    launchApkInstaller(targetFile)
                }

                targetFile
            }
        }
    }

    fun launchApkInstaller(apkFile: File) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            !context.packageManager.canRequestPackageInstalls()
        ) {
            val permissionIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${context.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(permissionIntent)
            return
        }

        val apkUri = FileProvider.getUriForFile(
            context,
            "${BuildConfig.APPLICATION_ID}.fileprovider",
            apkFile
        )

        val installIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(installIntent)
    }

    private fun isRemoteNewer(remote: String, local: String): Boolean {
        val remoteParts = remote.split(".").map { it.filter(Char::isDigit).toIntOrNull() ?: 0 }
        val localParts = local.split("-").first().split(".").map { it.filter(Char::isDigit).toIntOrNull() ?: 0 }
        val maxLen = maxOf(remoteParts.size, localParts.size)
        for (i in 0 until maxLen) {
            val r = remoteParts.getOrElse(i) { 0 }
            val l = localParts.getOrElse(i) { 0 }
            if (r > l) return true
            if (r < l) return false
        }
        return false
    }
}

object RestTimerAlertHelper {
    fun triggerAlert(context: Context, playSound: Boolean, vibrate: Boolean) {
        if (playSound) {
            runCatching {
                val tone = ToneGenerator(AudioManager.STREAM_ALARM, 90)
                tone.startTone(ToneGenerator.TONE_PROP_BEEP2, 500)
            }
        }
        if (vibrate) {
            runCatching {
                val pattern = longArrayOf(0, 220, 120, 220, 120, 350)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                    manager.defaultVibrator.vibrate(VibrationEffect.createWaveform(pattern, -1))
                } else {
                    @Suppress("DEPRECATION")
                    val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1))
                }
            }
        }
    }
}
