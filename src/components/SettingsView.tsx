import { useState } from 'react';
import { Bell, CheckCircle2, Download, RefreshCw, ShieldCheck, Sparkles, Volume2, Vibrate } from 'lucide-react';
import { UserSettings, WeightUnit } from '../types/gym';
import { playRestAlert } from '../utils/soundAndHaptics';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onOpenAndroidCode: () => void;
  onReopenOnboarding: () => void;
}

type UpdateCheckStatus =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'up_to_date'; message: string }
  | {
      state: 'available';
      tagName: string;
      assetName: string;
      assetUrl: string;
      notes: string;
    }
  | { state: 'error'; message: string };

export function SettingsView({
  settings,
  onUpdateSettings,
  onOpenAndroidCode,
  onReopenOnboarding,
}: SettingsViewProps) {
  const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus>({ state: 'idle' });
  const [testReleaseUrl, setTestReleaseUrl] = useState(settings.releaseUrlPreview);

  const handleSimulateOrCheckGitHub = async () => {
    setUpdateStatus({ state: 'checking' });

    const isPlaceholder =
      !testReleaseUrl.trim() || testReleaseUrl.includes('tu-usuario/gymtrack-android');

    if (isPlaceholder) {
      await new Promise((r) => setTimeout(r, 600));
      setUpdateStatus({
        state: 'available',
        tagName: 'v1.1.0',
        assetName: 'GymTrack-v1.1.0-release.apk',
        assetUrl: 'https://github.com/tu-usuario/gymtrack-android/releases/download/v1.1.0/GymTrack-v1.1.0-release.apk',
        notes:
          'Ejemplo de respuesta de /releases/latest: en Android nativo, GitHubUpdateManager consulta APP_RELEASE_URL con Accept: application/vnd.github+json + User-Agent: Android-App y descarga el binario directamente desde browser_download_url sin headers de autorización ni Accept: application/octet-stream.',
      });
      return;
    }

    try {
      const response = await fetch(testReleaseUrl.trim(), {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });
      if (!response.ok) {
        setUpdateStatus({
          state: 'error',
          message: `GitHub devolvió HTTP ${response.status}. Verifica que la URL apunte a un repositorio público válido.`,
        });
        return;
      }
      const data = await response.json();
      const tag = String(data.tag_name ?? '');
      const cleanTag = tag.replace(/^v/i, '');
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const apkAsset = assets.find((a: { name?: string }) =>
        String(a.name ?? '').toLowerCase().endsWith('.apk')
      );

      if (cleanTag && cleanTag !== settings.appVersionName && apkAsset) {
        setUpdateStatus({
          state: 'available',
          tagName: tag,
          assetName: String(apkAsset.name),
          assetUrl: String(apkAsset.browser_download_url || ''),
          notes: String(data.body || 'Nueva actualización lista para instalar vía FileProvider.'),
        });
      } else {
        setUpdateStatus({
          state: 'up_to_date',
          message: `Versión actual v${settings.appVersionName} al día (último tag: ${tag || 'sin tag'}).`,
        });
      }
    } catch {
      setUpdateStatus({
        state: 'error',
        message: 'No se pudo conectar con la URL indicada.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F6F8]">
          Ajustes
        </h1>
        <p className="mt-1 text-sm text-[#A0AAB8]">
          Configura tus preferencias de entrenamiento, alertas del temporizador y actualizaciones vía GitHub Releases.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Preferencias de entrenamiento */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#141820] p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
            Entrenamiento y Alertas
          </h2>

          <div>
            <span className="block text-xs font-semibold text-[#A0AAB8] mb-2">
              Unidad predeterminada para nuevos ejercicios
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0F1218] p-1 border border-white/[0.08]">
              {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultUnit: u })}
                  className={`rounded-lg py-2.5 text-xs font-bold uppercase transition-colors min-h-[42px] ${
                    settings.defaultUnit === u
                      ? 'bg-[#C4F82A] text-[#0B0D10]'
                      : 'text-[#A0AAB8] hover:text-[#F4F6F8]'
                  }`}
                >
                  {u === 'kg' ? 'Kilogramos (kg)' : 'Libras (lb)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
            <div className="flex items-start gap-3">
              <Volume2 className="mt-0.5 h-5 w-5 text-[#C4F82A] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F4F6F8]">Alerta sonora</p>
                <p className="text-xs text-[#A0AAB8]">
                  Reproduce un tono al terminar el descanso entre series.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundAlertEnabled}
              onClick={() =>
                onUpdateSettings({ soundAlertEnabled: !settings.soundAlertEnabled })
              }
              className={`relative h-7 w-12 rounded-full transition-colors shrink-0 ${
                settings.soundAlertEnabled ? 'bg-[#C4F82A]' : 'bg-[#272D37]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-[#0B0D10] transition-transform ${
                  settings.soundAlertEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
            <div className="flex items-start gap-3">
              <Vibrate className="mt-0.5 h-5 w-5 text-[#C4F82A] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F4F6F8]">Vibración háptica</p>
                <p className="text-xs text-[#A0AAB8]">
                  Vibra al completar la cuenta atrás del descanso.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.vibrationAlertEnabled}
              onClick={() =>
                onUpdateSettings({ vibrationAlertEnabled: !settings.vibrationAlertEnabled })
              }
              className={`relative h-7 w-12 rounded-full transition-colors shrink-0 ${
                settings.vibrationAlertEnabled ? 'bg-[#C4F82A]' : 'bg-[#272D37]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-[#0B0D10] transition-transform ${
                  settings.vibrationAlertEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={() =>
                playRestAlert(settings.soundAlertEnabled, settings.vibrationAlertEnabled)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#1A1F29] px-4 py-2.5 text-sm font-semibold text-[#F4F6F8] hover:bg-[#232936] min-h-[44px]"
            >
              <Bell className="h-4 w-4 text-[#C4F82A]" />
              Probar alerta de descanso
            </button>

            <button
              type="button"
              onClick={onReopenOnboarding}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C4F82A]/50 bg-[#1A2016] px-4 py-2.5 text-sm font-bold text-[#C4F82A] hover:bg-[#232C1D] min-h-[44px]"
            >
              <Sparkles className="h-4 w-4" />
              Rehacer cuestionario inicial
            </button>
          </div>
        </section>

        {/* Auto-actualización GitHub */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#141820] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4F6F8]">
                Buscar Actualizaciones (GitHub)
              </h2>
              <p className="mt-0.5 text-xs text-[#A0AAB8] tabular-nums">
                Build actual: v{settings.appVersionName} (versionCode {settings.appVersionCode})
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#C4F82A] shrink-0" />
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0F1218] p-3.5 text-xs text-[#A0AAB8] space-y-1.5">
            <p className="font-semibold text-[#F4F6F8]">Flujo nativo en Android (GitHubUpdateManager.kt)</p>
            <p>
              1. <span className="font-mono text-[#F4F6F8]">app/build.gradle.kts</span> lee{' '}
              <span className="font-mono text-[#C4F82A]">APP_VERSION_NAME</span> y{' '}
              <span className="font-mono text-[#C4F82A]">APP_VERSION_CODE</span> desde entorno.
            </p>
            <p>
              2. Consulta <span className="font-mono text-[#F4F6F8]">APP_RELEASE_URL</span> con{' '}
              <span className="font-mono">Accept: application/vnd.github+json</span> y{' '}
              <span className="font-mono">User-Agent: Android-App</span>.
            </p>
            <p>
              3. Descarga el <span className="font-mono text-[#F4F6F8]">.apk</span> directamente desde{' '}
              <span className="font-mono text-[#C4F82A]">browser_download_url</span> sin headers de autorización ni{' '}
              <span className="font-mono">Accept: application/octet-stream</span> e instala con{' '}
              <span className="font-mono">FileProvider</span> (<span className="font-mono">REQUEST_INSTALL_PACKAGES</span>).
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0AAB8] mb-1.5">
              Endpoint /releases/latest de prueba (opcional)
            </label>
            <input
              type="url"
              value={testReleaseUrl}
              onChange={(e) => {
                setTestReleaseUrl(e.target.value);
                onUpdateSettings({ releaseUrlPreview: e.target.value });
              }}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0F1218] px-3.5 py-2.5 font-mono text-xs text-[#F4F6F8] focus:border-[#C4F82A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleSimulateOrCheckGitHub}
              disabled={updateStatus.state === 'checking'}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C4F82A] px-5 py-2.5 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] disabled:opacity-50 min-h-[44px]"
            >
              <RefreshCw
                className={`h-4 w-4 ${updateStatus.state === 'checking' ? 'animate-spin' : ''}`}
              />
              Buscar actualizaciones
            </button>

            <button
              type="button"
              onClick={onOpenAndroidCode}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#1A1F29] px-4 py-2.5 text-sm font-semibold text-[#F4F6F8] hover:bg-[#232936] min-h-[44px]"
            >
              Ver código Kotlin & Gradle
            </button>
          </div>

          {updateStatus.state === 'up_to_date' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>{updateStatus.message}</p>
            </div>
          )}

          {updateStatus.state === 'available' && (
            <div className="rounded-xl border border-[#FF7A2F]/40 bg-[#FF7A2F]/10 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#F4F6F8]">
                  Actualización detectada: {updateStatus.tagName}
                </p>
                <Download className="h-4 w-4 text-[#FF7A2F]" />
              </div>
              <p className="font-mono text-xs text-[#FF7A2F] break-all">
                {updateStatus.assetName} · {updateStatus.assetUrl}
              </p>
              <p className="text-xs text-[#D1D5DB]">{updateStatus.notes}</p>
            </div>
          )}

          {updateStatus.state === 'error' && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200">
              {updateStatus.message}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
