import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { WorkspaceRepository } from './core/workspace/application/workspace.repository';
import { InventoryRepository } from './features/inventory/application/ports/inventory.repository';

describe('application routes', () => {
  const inventory = {
    medicines: signal([]), lots: signal([]), movements: signal([]), forecasts: signal([]), analytics: signal(null),
    load: async () => {}, refreshForecast: async () => {}, refreshAnalytics: async () => {}, recordMovement: async () => {},
    searchMovements: async () => ({ items: [], page: 1, pageSize: 20, totalItems: 0, totalPages: 0 }),
    exportMovements: async () => [], receiveLot: async () => {}, createMedicine: async () => {},
  };
  const workspace = {
    dashboard: signal(null), alerts: signal([]), users: signal([]),
    loadDashboard: async () => {}, loadAlerts: async () => {}, loadUsers: async () => {},
    inviteUser: async () => null, updateUserRole: async () => {}, setUserStatus: async () => {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        { provide: InventoryRepository, useValue: inventory },
        { provide: WorkspaceRepository, useValue: workspace },
        { provide: AuthService, useValue: {
          user: signal({ id: 'user-1', name: 'Usuário da API', email: 'usuario@hospital.com', role: 'farmacia', hospital: 'Hospital', unit: 'Unidade' }),
          initializeSession: async () => {}, logout: async () => {},
        } },
      ],
    }).compileComponents();
  });

  it('opens the dashboard without local demonstration records', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Dashboard');
    expect(compiled.textContent).not.toContain('Dados ilustrativos.');
    expect(compiled.textContent).not.toContain('Amoxicilina 500 mg');
  }, 20000);

  it('navigates to the medication page with no locally seeded catalog', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/medicamentos');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(router.url).toBe('/medicamentos');
    expect(compiled.querySelector('h1')?.textContent).toContain('Medicamentos');
    expect(compiled.textContent).not.toContain('Amoxicilina 500 mg');
  });
});
