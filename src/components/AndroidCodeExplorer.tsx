import { useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderTree } from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidSourceFile } from '../data/androidProjectFiles';
import { createZipBlob } from '../utils/zipBuilder';

export function AndroidCodeExplorer() {
  const [selectedFile, setSelectedFile] = useState<AndroidSourceFile>(
    ANDROID_PROJECT_FILES[0]
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const categories: AndroidSourceFile['category'][] = [
    'Gradle & Manifest',
    'Auto-Actualización GitHub',
    'Datos (Room & DataStore)',
    'UI Jetpack Compose',
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedPath(selectedFile.path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadZip = () => {
    const blob = createZipBlob(
      ANDROID_PROJECT_FILES.map((f) => ({
        path: `GymTrack-Android/${f.path}`,
        content: f.content,
      }))
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'GymTrack-Android-Kotlin.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F6F8]">
            Proyecto Nativo Android (Kotlin)
          </h1>
          <p className="mt-1 text-sm text-[#A0AAB8] max-w-2xl">
            Código fuente completo listo para Android Studio con Jetpack Compose, Room, DataStore, configuración Gradle por variables de entorno y auto-actualización desde GitHub Releases.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C4F82A] px-5 py-3 text-sm font-bold text-[#0B0D10] hover:bg-[#d2ff4d] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Download className="h-4 w-4 stroke-[2.5]" />
          Descargar Proyecto (.zip)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* Árbol de archivos */}
        <aside className="rounded-2xl border border-white/[0.08] bg-[#141820] p-4 space-y-4 max-h-[680px] overflow-y-auto">
          <div className="flex items-center gap-2 text-xs font-bold text-[#A0AAB8] px-1">
            <FolderTree className="h-4 w-4 text-[#C4F82A]" />
            <span>{ANDROID_PROJECT_FILES.length} archivos en /android</span>
          </div>

          {categories.map((cat) => {
            const files = ANDROID_PROJECT_FILES.filter((f) => f.category === cat);
            return (
              <div key={cat} className="space-y-1">
                <p className="px-2 text-xs font-semibold text-[#C4F82A]">{cat}</p>
                {files.map((file) => {
                  const isActive = selectedFile.path === file.path;
                  const shortName = file.path.split('/').pop() ?? file.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedFile(file)}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors min-h-[40px] ${
                        isActive
                          ? 'bg-[#C4F82A] font-bold text-[#0B0D10]'
                          : 'text-[#D1D5DB] hover:bg-white/[0.06] hover:text-[#F4F6F8]'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        {/* Visor de código */}
        <section className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#141820] overflow-hidden min-w-0">
          <div className="flex flex-col gap-3 border-b border-white/[0.08] bg-[#181D27] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-[#C4F82A] truncate">
                {selectedFile.path}
              </p>
              <p className="mt-0.5 text-xs text-[#A0AAB8]">{selectedFile.summary}</p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#141820] px-3.5 py-2 text-xs font-semibold text-[#F4F6F8] hover:bg-white/[0.08] transition-colors shrink-0 min-h-[40px]"
            >
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#C4F82A]" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 overflow-auto p-5 font-mono text-xs leading-relaxed text-[#E5E7EB] max-h-[600px] bg-[#0E1117]">
            <code>{selectedFile.content}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
