import React, { useState, useEffect } from 'react';
import { Download, Share, X } from 'lucide-react';

/**
 * Floating "Install App" button that listens for the PWA `beforeinstallprompt`
 * event (Chrome / Edge / Samsung Internet) and shows a manual tip for iOS.
 */
export const InstallAppButton = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  useEffect(() => {
    // Detect standalone (already installed)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (isStandalone) {
      setInstalled(true);
      return;
    }

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  const handleClick = async () => {
    if (isIos) {
      setShowIosTip(true);
      return;
    }
    if (!deferredPrompt) {
      setShowIosTip(true);
      return;
    }
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') setInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <>
      <button
        data-testid="install-app-btn"
        onClick={handleClick}
        className="fixed bottom-5 right-5 z-[2000] bg-[#1E3F30] hover:bg-[#2C5C46] text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2 font-medium text-sm"
      >
        <Download className="w-4 h-4" /> Install App
      </button>

      {showIosTip && (
        <div className="fixed inset-0 bg-black/50 z-[3000] flex items-center justify-center p-4" onClick={() => setShowIosTip(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-xl font-black text-[#1E3F30]">Install kdk enviro</h3>
              <button onClick={() => setShowIosTip(false)}><X className="w-5 h-5" /></button>
            </div>
            {isIos ? (
              <>
                <p className="text-sm text-[#5C665D] mb-3">On iPhone / iPad:</p>
                <ol className="text-sm space-y-2 pl-2 list-decimal list-inside">
                  <li>Open this site in <b>Safari</b>.</li>
                  <li>Tap the <Share className="w-3 h-3 inline" /> Share icon.</li>
                  <li>Scroll and tap <b>"Add to Home Screen"</b>.</li>
                  <li>Tap <b>Add</b>.</li>
                </ol>
              </>
            ) : (
              <>
                <p className="text-sm text-[#5C665D] mb-3">On Android / Chrome:</p>
                <ol className="text-sm space-y-2 pl-2 list-decimal list-inside">
                  <li>Open the browser menu (⋮).</li>
                  <li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li>
                  <li>Confirm to install.</li>
                </ol>
                <p className="text-xs text-[#88A08A] mt-3">
                  If install option didn't appear, keep using the app for a few more visits — Chrome usually unlocks install after a short engagement.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
