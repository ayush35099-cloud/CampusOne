import React, { useEffect, useState } from 'react';
import { WifiOff, Download, RefreshCw, X } from 'lucide-react';

export default function PwaStatusBar() {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installDismissed, setInstallDismissed] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState(null);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onSwUpdate = (e) => {
      setWaitingWorker(e.detail?.worker || null);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('campusone-sw-update', onSwUpdate);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('campusone-sw-update', onSwUpdate);
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }

  function handleApplyUpdate() {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  }

  return (
    <>
      {!online && (
        <div className="bg-amber-600 text-white px-4 py-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>You are offline. Live ERP operations require the CampusOne backend.</span>
        </div>
      )}

      {waitingWorker && (
        <div className="bg-forest-900 text-white px-4 py-2 text-xs sm:text-sm flex items-center justify-between gap-3 border-b border-forest-800">
          <span>A new version of CampusOne is ready.</span>
          <button
            onClick={handleApplyUpdate}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reload to Update
          </button>
        </div>
      )}

      {installPrompt && !installDismissed && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs sm:text-sm text-forest-950 flex items-center justify-between gap-3">
          <span>Install <b>CampusOne</b> on your device for standalone app access.</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Install App
            </button>
            <button
              onClick={() => setInstallDismissed(true)}
              aria-label="Dismiss install prompt"
              className="p-1 text-slate-500 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
