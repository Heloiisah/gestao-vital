import { Injectable, signal } from '@angular/core';

interface AccessibilitySettings {
  fontScale: 90 | 100 | 120;
  contrastLevel: 'standard' | 'high' | 'maximum';
  displayMode: 'light' | 'dark' | 'high-contrast';
  underlineLinks: boolean;
  textSpacing: boolean;
  reducedMotion: boolean;
}

const defaults: AccessibilitySettings = {
  fontScale: 100,
  contrastLevel: 'standard',
  displayMode: 'light',
  underlineLinks: false,
  textSpacing: false,
  reducedMotion: false,
};

@Injectable({ providedIn: 'root' })
export class AccessibilityPreferences {
  private readonly storageKey = 'gestao-vital.accessibility';
  private readonly settings = signal(this.readSettings());
  readonly fontScale = signal(this.settings().fontScale);
  readonly contrastLevel = signal(this.settings().contrastLevel);
  readonly displayMode = signal(this.settings().displayMode);
  readonly underlineLinks = signal(this.settings().underlineLinks);
  readonly textSpacing = signal(this.settings().textSpacing);
  readonly reducedMotion = signal(this.settings().reducedMotion);
  readonly speaking = signal(false);

  setFontScale(value: 90 | 100 | 120): void { this.update({ fontScale: value }); }
  setContrastLevel(value: AccessibilitySettings['contrastLevel']): void { this.update({ contrastLevel: value }); }
  setDisplayMode(value: AccessibilitySettings['displayMode']): void { this.update({ displayMode: value }); }
  setUnderlineLinks(value: boolean): void { this.update({ underlineLinks: value }); }
  setTextSpacing(value: boolean): void { this.update({ textSpacing: value }); }
  setReducedMotion(value: boolean): void { this.update({ reducedMotion: value }); }

  reset(): void {
    this.settings.set({ ...defaults });
    this.publish();
    this.persist();
  }

  private update(change: Partial<AccessibilitySettings>): void {
    this.settings.update((current) => ({ ...current, ...change }));
    this.publish();
    this.persist();
  }

  private publish(): void {
    const settings = this.settings();
    this.fontScale.set(settings.fontScale);
    this.contrastLevel.set(settings.contrastLevel);
    this.displayMode.set(settings.displayMode);
    this.underlineLinks.set(settings.underlineLinks);
    this.textSpacing.set(settings.textSpacing);
    this.reducedMotion.set(settings.reducedMotion);
  }

  private readSettings(): AccessibilitySettings {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? { ...defaults, ...JSON.parse(stored) as Partial<AccessibilitySettings> } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  }

  private persist(): void {
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.settings())); }
    catch { /* Preferences remain active for this page view. */ }
  }

  toggleReadAloud(text: string): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return false;
    if (this.speaking() || window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      this.speaking.set(false);
      return true;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.onend = () => this.speaking.set(false);
    utterance.onerror = () => this.speaking.set(false);
    this.speaking.set(true);
    window.speechSynthesis.speak(utterance);
    return true;
  }
}
