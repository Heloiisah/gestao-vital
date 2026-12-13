import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { AccessibilityPreferences } from '../accessibility-preferences.service';
import { LucideAccessibility } from '@lucide/angular';

@Component({
  selector: 'app-accessibility-menu',
  standalone: true,
  imports: [CommonModule, LucideAccessibility],
  styleUrl: './accessibility-menu.scss',
  templateUrl: './accessibility-menu.html',
})
export class AccessibilityMenu {
  @Output() readonly closed = new EventEmitter<void>();
  protected readonly preferences = inject(AccessibilityPreferences);
  protected readonly message = signal('');

  protected reset(): void {
    this.preferences.reset();
    this.message.set('Preferências restauradas.');
  }
}
