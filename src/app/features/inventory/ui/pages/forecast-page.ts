import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { LucideChartNoAxesCombined } from '@lucide/angular';
import { AuthService } from '../../../../core/auth/auth.service';
import { WorkspaceUiState } from '../../../../core/layout/workspace-ui-state.service';
import { InventoryRepository } from '../../application/ports/inventory.repository';
import { PageSkeleton } from '../../../../shared/ui/page-skeleton/page-skeleton';

@Component({ selector: 'app-forecast-page', standalone: true, imports: [CommonModule, LucideChartNoAxesCombined, PageSkeleton], templateUrl: './forecast-page.html' })
export class ForecastPage {
  protected readonly ui = inject(WorkspaceUiState);
  private readonly repository = inject(InventoryRepository);
  protected readonly demoMode = inject(AuthService).isDemo;
  protected readonly forecast = computed(() => this.repository.forecasts()[0] ?? null);
  protected readonly analytics = this.repository.analytics;
  protected readonly analyticsLoading = signal(false);
  protected readonly analyticsError = signal('');

  protected formatDateOnly(value: string): string {
    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
  }

  constructor() {
    if (!this.demoMode) void this.loadAnalytics();
  }

  private async loadAnalytics(): Promise<void> {
    this.analyticsLoading.set(true);
    this.analyticsError.set('');
    try {
      await this.repository.refreshAnalytics();
    } catch (error) {
      this.analyticsError.set(error instanceof Error ? error.message : 'Não foi possível carregar as análises do estoque.');
    } finally {
      this.analyticsLoading.set(false);
    }
  }
}
