import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePtBr from '@angular/common/locales/pt';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { HttpInventoryRepository } from './features/inventory/adapters/outbound/http/http-inventory.repository';
import { InventoryRepository } from './features/inventory/application/ports/inventory.repository';
import { authInterceptor } from './core/http/auth.interceptor';
import { AuthService } from './core/auth/auth.service';
import { HttpWorkspaceRepository } from './core/workspace/adapters/http/http-workspace.repository';
import { WorkspaceRepository } from './core/workspace/application/workspace.repository';

registerLocaleData(localePtBr, 'pt-BR');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => inject(AuthService).initializeSession()),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes, withViewTransitions()),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: InventoryRepository, useClass: HttpInventoryRepository },
    { provide: WorkspaceRepository, useClass: HttpWorkspaceRepository },
  ]
};
