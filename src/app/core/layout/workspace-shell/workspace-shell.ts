import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import {
  LucideAccessibility, LucideArrowDownToLine, LucideArrowRight, LucideArrowUpFromLine, LucideBell,
  LucideBoxes, LucideBuildingComplex, LucideCalendarDays, LucideChartColumnIncreasing,
  LucideChartNoAxesCombined, LucideCheck, LucideChevronDown, LucideCircleHelp,
  LucideFileText, LucideHeartPulse, LucideLayoutDashboard, LucidePackage, LucidePill,
  LucidePlus, LucideSearch, LucideSettings, LucideUserRound, LucideUsers,
} from '@lucide/angular';
import { AuthService } from '../../auth/auth.service';
import { WorkspaceUiState } from '../workspace-ui-state.service';
import { InventoryRepository } from '../../../features/inventory/application/ports/inventory.repository';
import { MovementKind } from '../../../features/inventory/domain/inventory.models';
import { MedicineDialogComponent } from '../../../features/inventory/ui/medicine-dialog/medicine-dialog';
import { MovementDialogComponent } from '../../../features/inventory/ui/movement-dialog/movement-dialog';
import { PageSkeleton } from '../../../shared/ui/page-skeleton/page-skeleton';
import { WorkspaceRepository } from '../../workspace/application/workspace.repository';
import { AccessibilityMenu } from '../../accessibility/accessibility-menu/accessibility-menu';
import { AccessibilityPreferences } from '../../accessibility/accessibility-preferences.service';
import { HelpGuideDialog } from '../../accessibility/help-guide-dialog/help-guide-dialog';

type PageKey = 'dashboard' | 'medicamentos' | 'estoque' | 'movimentacoes' | 'previsoes' | 'relatorios' | 'acessos';
type NavGroupKey = 'cadastros' | 'estoque' | 'consumo';

@Component({
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, MedicineDialogComponent, MovementDialogComponent, PageSkeleton, AccessibilityMenu, HelpGuideDialog,
    LucideAccessibility, LucideArrowDownToLine, LucideArrowRight, LucideArrowUpFromLine, LucideBell, LucideBoxes, LucideBuildingComplex,
    LucideCalendarDays, LucideChartColumnIncreasing, LucideChartNoAxesCombined, LucideCheck, LucideChevronDown,
    LucideCircleHelp, LucideFileText, LucideHeartPulse, LucideLayoutDashboard, LucidePackage, LucidePill,
    LucidePlus, LucideSearch, LucideSettings, LucideUserRound, LucideUsers],
  selector: 'app-workspace-shell',
  styleUrl: './workspace-shell.scss',
  templateUrl: './workspace-shell.html',
})
export class WorkspaceShell {
  private readonly repository = inject(InventoryRepository);
  private readonly workspace = inject(WorkspaceRepository);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  protected readonly ui = inject(WorkspaceUiState);
  protected readonly accessibility = inject(AccessibilityPreferences);
  protected readonly user = this.auth.user;
  protected readonly alerts = this.workspace.alerts;
  protected readonly recentAlerts = computed(() => this.alerts().slice(0, 5));
  protected readonly dataLoading = signal(false);
  protected readonly expandedNavGroups = signal<Record<NavGroupKey, boolean>>({ cadastros: true, estoque: true, consumo: true });
  private readonly routePath = signal(this.router.url);
  protected readonly activePage = computed(() => (this.routePath().split(/[/?#]/).filter(Boolean).at(-1) ?? 'dashboard') as PageKey);
  protected readonly pageTitle = computed(() => ({ dashboard: 'Dashboard', medicamentos: 'Medicamentos', estoque: 'Lotes e estoque', movimentacoes: 'Movimentações', previsoes: 'Consumo e previsões', relatorios: 'Relatórios', acessos: 'Pessoas e acessos' } as Record<PageKey, string>)[this.activePage()] ?? 'Dashboard');
  protected readonly lowStockCount = computed(() => this.repository.medicines().filter((item) => item.status !== 'Regular').length);
  protected readonly canOperateStock = computed(() => this.user()?.role === 'farmacia');
  protected readonly skeletonVariant = computed(() => this.activePage() === 'dashboard' ? 'dashboard' : this.activePage() === 'previsoes' ? 'forecast' : 'table');

  constructor() {
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((event) => {
        this.routePath.set(event.urlAfterRedirects);
        this.ui.showNotifications.set(false);
        this.ui.query.set('');
        requestAnimationFrame(() => document.getElementById('page-title')?.focus({ preventScroll: true }));
      });
    if (this.user()) void this.loadData();
  }

  protected openMovement(kind: MovementKind = 'Saída'): void { this.ui.openMovement(kind); }
  protected notify(message: string): void { this.ui.notify(message); }
  protected toggleNavGroup(group: NavGroupKey): void {
    this.expandedNavGroups.update((groups) => ({ ...groups, [group]: !groups[group] }));
  }

  protected async setForecastPeriod(value: string | number): Promise<void> {
    const days = Number(value);
    if (![30, 90, 180, 365].includes(days)) return;
    this.ui.period.set(days);
    this.ui.forecastLoading.set(true);
    try {
      const results = await Promise.allSettled([this.repository.refreshForecast(days), this.workspace.loadDashboard(days)]);
      const failed = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
      if (failed) this.ui.notify(failed.reason instanceof Error ? failed.reason.message : 'Não foi possível atualizar os dados do período.');
    } finally { this.ui.forecastLoading.set(false); }
  }

  private async loadData(): Promise<void> {
    this.dataLoading.set(true);
    const results = await Promise.allSettled([
      this.repository.load(),
      this.repository.refreshForecast(this.ui.period()),
      this.workspace.loadDashboard(this.ui.period()),
      this.workspace.loadAlerts(),
    ]);
    const failed = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
    if (failed) this.ui.notify(failed.reason instanceof Error ? failed.reason.message : 'Não foi possível carregar todos os dados.');
    this.dataLoading.set(false);
  }
}
