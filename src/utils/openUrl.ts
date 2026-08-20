import { registerPlugin, Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

interface NativeLauncherPlugin {
  openInChrome(options: { url: string }): Promise<void>;
  openWithChooser(options: { url: string }): Promise<void>;
}

const NativeLauncher = registerPlugin<NativeLauncherPlugin>('NativeLauncher');

export async function openExternalUrl(url: string): Promise<void> {
  if (!url || url === '#' || url.trim() === '') return;

  const formattedUrl = url.startsWith('http://') || url.startsWith('https://')
    ? url
    : `https://${url}`;

  // User preference: 'chrome' (Direct Chrome App), 'chooser' (System Picker - Just Once / Always), 'inapp' (In-App Tab)
  const mode = localStorage.getItem('avivault_browser_preference') || 'chrome';

  if (Capacitor.isNativePlatform()) {
    try {
      if (mode === 'chrome') {
        await NativeLauncher.openInChrome({ url: formattedUrl });
        return;
      } else if (mode === 'chooser') {
        await NativeLauncher.openWithChooser({ url: formattedUrl });
        return;
      } else if (mode === 'inapp') {
        await Browser.open({ url: formattedUrl });
        return;
      }
    } catch (e) {
      console.warn('Native open failed, falling back:', e);
      try {
        window.open(formattedUrl, '_system');
        return;
      } catch (err) {}
    }
  }

  // Web / Desktop fallback
  const link = document.createElement('a');
  link.href = formattedUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
