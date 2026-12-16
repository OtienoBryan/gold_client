import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

export function InstallPrompt() {
  const [prompt, setPrompt] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    const handler = (e: Event) => { e.preventDefault(); setPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!prompt || dismissed) return null;

  const install = async () => {
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setPrompt(null);
  };

  return (
    <>
      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-[9998] flex justify-center px-4 pb-4 pointer-events-none">
        <div className="w-full max-w-sm bg-gray-950 rounded-3xl shadow-2xl border border-white/10 overflow-hidden pointer-events-auto">

          {/* Gold accent bar */}
          <div className="h-1 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600" />

          <div className="px-4 py-3 flex items-center gap-3">
            {/* Icon */}
            <div className="w-10 h-10 shrink-0 rounded-xl bg-black border border-white/10 overflow-hidden">
              <img
                src="/logo-gold-standard-cars.png"
                alt="Gold Standard Cars"
                className="w-full h-full object-contain"
                onError={(e) => { e.currentTarget.src = "/favicon.png"; }}
              />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm leading-tight">Gold Standard Cars</p>
              <p className="text-gray-400 text-xs leading-tight">Add to your home screen</p>
            </div>

            {/* Install button */}
            <button
              onClick={install}
              className="shrink-0 flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-400 active:scale-95 text-black font-bold text-xs px-3 py-2 rounded-xl transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>

            {/* Dismiss */}
            <button
              onClick={() => setDismissed(true)}
              className="shrink-0 p-1 text-gray-500 hover:text-white transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
