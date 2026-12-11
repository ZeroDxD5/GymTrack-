import settingsGradle from '../../android/settings.gradle.kts?raw';
import rootBuildGradle from '../../android/build.gradle.kts?raw';
import gradleProperties from '../../android/gradle.properties?raw';
import libsVersionsToml from '../../android/gradle/libs.versions.toml?raw';
import appBuildGradle from '../../android/app/build.gradle.kts?raw';
import androidManifest from '../../android/app/src/main/AndroidManifest.xml?raw';
import filePathsXml from '../../android/app/src/main/res/xml/file_paths.xml?raw';
import stringsXml from '../../android/app/src/main/res/values/strings.xml?raw';
import themesXml from '../../android/app/src/main/res/values/themes.xml?raw';
import icLauncherBgXml from '../../android/app/src/main/res/drawable/ic_launcher_background.xml?raw';
import icLauncherFgXml from '../../android/app/src/main/res/drawable/ic_launcher_foreground.xml?raw';
import icLauncherXml from '../../android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml?raw';
import icLauncherRoundXml from '../../android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml?raw';
import proguardRules from '../../android/app/proguard-rules.pro?raw';
import entitiesKt from '../../android/app/src/main/java/com/gymtrack/app/data/model/Entities.kt?raw';
import daoKt from '../../android/app/src/main/java/com/gymtrack/app/data/local/GymTrackDao.kt?raw';
import databaseKt from '../../android/app/src/main/java/com/gymtrack/app/data/local/GymTrackDatabase.kt?raw';
import catalogSeedKt from '../../android/app/src/main/java/com/gymtrack/app/data/local/CatalogSeedData.kt?raw';
import planGeneratorKt from '../../android/app/src/main/java/com/gymtrack/app/data/local/PlanGenerator.kt?raw';
import activeStoreKt from '../../android/app/src/main/java/com/gymtrack/app/data/local/ActiveWorkoutStore.kt?raw';
import updaterKt from '../../android/app/src/main/java/com/gymtrack/app/data/update/GitHubUpdateManager.kt?raw';
import themeKt from '../../android/app/src/main/java/com/gymtrack/app/ui/theme/Theme.kt?raw';
import viewModelKt from '../../android/app/src/main/java/com/gymtrack/app/ui/viewmodel/GymTrackViewModel.kt?raw';
import muscleMapCanvasKt from '../../android/app/src/main/java/com/gymtrack/app/ui/components/MuscleMapCanvas.kt?raw';
import stepAnimatorCanvasKt from '../../android/app/src/main/java/com/gymtrack/app/ui/components/ExerciseStepAnimatorCanvas.kt?raw';
import routinesScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/RoutinesScreen.kt?raw';
import onboardingScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/OnboardingScreen.kt?raw';
import catalogScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/CatalogScreen.kt?raw';
import activeScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/ActiveWorkoutScreen.kt?raw';
import historyScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/HistoryProgressScreen.kt?raw';
import settingsScreenKt from '../../android/app/src/main/java/com/gymtrack/app/ui/screens/SettingsScreen.kt?raw';
import mainActivityKt from '../../android/app/src/main/java/com/gymtrack/app/MainActivity.kt?raw';

export interface AndroidSourceFile {
  path: string;
  category: 'Gradle & Manifest' | 'Datos (Room & DataStore)' | 'Auto-Actualización GitHub' | 'UI Jetpack Compose';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'app/build.gradle.kts',
    category: 'Gradle & Manifest',
    summary: 'Lee APP_VERSION_NAME, APP_VERSION_CODE y APP_RELEASE_URL desde variables de entorno.',
    content: appBuildGradle,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Gradle & Manifest',
    summary: 'Declara REQUEST_INSTALL_PACKAGES, VIBRATE, INTERNET y el FileProvider para instalar APKs.',
    content: androidManifest,
  },
  {
    path: 'app/src/main/res/xml/file_paths.xml',
    category: 'Gradle & Manifest',
    summary: 'Rutas seguras expuestas por FileProvider para cache/updates y descargas.',
    content: filePathsXml,
  },
  {
    path: 'gradle/libs.versions.toml',
    category: 'Gradle & Manifest',
    summary: 'Catálogo de versiones: Compose BOM, Room, DataStore, OkHttp y KSP.',
    content: libsVersionsToml,
  },
  {
    path: 'settings.gradle.kts',
    category: 'Gradle & Manifest',
    summary: 'Configuración de repositorios y módulo :app.',
    content: settingsGradle,
  },
  {
    path: 'build.gradle.kts',
    category: 'Gradle & Manifest',
    summary: 'Plugins de Android, Kotlin y KSP a nivel raíz.',
    content: rootBuildGradle,
  },
  {
    path: 'gradle.properties',
    category: 'Gradle & Manifest',
    summary: 'Opciones JVM y AndroidX.',
    content: gradleProperties,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    category: 'Gradle & Manifest',
    summary: 'Nombre de la aplicación GymTrack.',
    content: stringsXml,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    category: 'Gradle & Manifest',
    summary: 'Tema oscuro de ventana y barras del sistema.',
    content: themesXml,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    category: 'Gradle & Manifest',
    summary: 'Ícono adaptativo de la aplicación.',
    content: icLauncherXml,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    category: 'Gradle & Manifest',
    summary: 'Ícono adaptativo circular de la aplicación.',
    content: icLauncherRoundXml,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    category: 'Gradle & Manifest',
    summary: 'Fondo oscuro (#0B0D10) del ícono adaptativo.',
    content: icLauncherBgXml,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    category: 'Gradle & Manifest',
    summary: 'Vector de mancuerna verde neón (#C4F82A) para el ícono de GymTrack.',
    content: icLauncherFgXml,
  },
  {
    path: 'app/proguard-rules.pro',
    category: 'Gradle & Manifest',
    summary: 'Reglas de conservación ProGuard/R8 para entidades Room.',
    content: proguardRules,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/update/GitHubUpdateManager.kt',
    category: 'Auto-Actualización GitHub',
    summary: 'Consulta /releases/latest (Accept: application/vnd.github+json, User-Agent: Android-App), descarga el .apk directamente desde browser_download_url sin token e instala con FileProvider.',
    content: updaterKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/model/Entities.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Entidades Room: RoutineEntity, ExerciseEntity, WorkoutSessionEntity y CompletedSetEntity.',
    content: entitiesKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/local/GymTrackDao.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Consultas reactivas Flow, transacciones de guardado y evolución de peso máximo.',
    content: daoKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/local/GymTrackDatabase.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Base de datos Room v4 singleton con catálogo de 54 ejercicios y rutinas iniciales.',
    content: databaseKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/local/CatalogSeedData.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Catálogo de 54 ejercicios con bandas elásticas, gemelos, Kegel, respiración y técnica paso a paso.',
    content: catalogSeedKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/local/PlanGenerator.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Generador semanal de 2 a 5 días por objetivo, equipamiento y nivel de dificultad.',
    content: planGeneratorKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/data/local/ActiveWorkoutStore.kt',
    category: 'Datos (Room & DataStore)',
    summary: 'Persistencia inmediata en DataStore del entrenamiento activo y preferencias.',
    content: activeStoreKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/viewmodel/GymTrackViewModel.kt',
    category: 'UI Jetpack Compose',
    summary: 'Estado reactivo, generador de planes, niveles de dificultad, temporizador y auto-actualización.',
    content: viewModelKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/components/MuscleMapCanvas.kt',
    category: 'UI Jetpack Compose',
    summary: 'Mapa muscular anatómico 100% offline dibujado con Compose Canvas (frontal y trasero).',
    content: muscleMapCanvasKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/components/ExerciseStepAnimatorCanvas.kt',
    category: 'UI Jetpack Compose',
    summary: 'Figura articulada animada 100% offline (Paso 1/Paso 2) con Play/Pausa y errores comunes.',
    content: stepAnimatorCanvasKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/theme/Theme.kt',
    category: 'UI Jetpack Compose',
    summary: 'Paleta oscura de alto contraste con acento verde neón (#C4F82A).',
    content: themeKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/OnboardingScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'Cuestionario inicial de bienvenida (4 preguntas) con generación automática de rutinas.',
    content: onboardingScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/RoutinesScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'CRUD de rutinas, selector de dificultad y ficha "¿Para qué sirve?".',
    content: routinesScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/CatalogScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'Catálogo por categorías, filtro de nivel, Mapa Muscular y temporizador Kegel/Respiración.',
    content: catalogScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/ActiveWorkoutScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'Registro rápido de series, peso real y temporizador de descanso integrado.',
    content: activeScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/HistoryProgressScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'Historial de sesiones y gráfica Canvas de evolución de peso máximo.',
    content: historyScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/ui/screens/SettingsScreen.kt',
    category: 'UI Jetpack Compose',
    summary: 'Ajustes de unidad, alertas y botón Buscar actualizaciones de GitHub.',
    content: settingsScreenKt,
  },
  {
    path: 'app/src/main/java/com/gymtrack/app/MainActivity.kt',
    category: 'UI Jetpack Compose',
    summary: 'Navegación inferior y punto de entrada Compose.',
    content: mainActivityKt,
  },
];
