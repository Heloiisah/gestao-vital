import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="activation-page">
      <h1>Ativar convite Gestão Vital</h1>
      <p>Defina seu nome e uma senha com pelo menos 12 caracteres.</p>
      <form (ngSubmit)="activate()">
        <label>Nome<input name="name" required [(ngModel)]="name" autocomplete="name"></label>
        <label>Senha<input name="password" type="password" minlength="12" required [(ngModel)]="password" autocomplete="new-password"></label>
        <button type="submit" [disabled]="loading()">{{ loading() ? 'Ativando…' : 'Ativar acesso' }}</button>
      </form>
      @if (message()) { <p role="status">{{ message() }}</p> }
      @if (error()) { <p role="alert">{{ error() }}</p> }
      <a routerLink="/login">Ir para o login</a>
    </main>
  `,
  styles: [`:host{display:grid;min-height:100vh;place-items:center;background:#f6f7fb}.activation-page{width:min(420px,calc(100% - 32px));padding:28px;background:white;border-radius:12px;box-shadow:0 10px 35px #18243a18;font:16px system-ui}form,label{display:grid;gap:12px}form{margin:24px 0}label{gap:6px}input,button{font:inherit;padding:12px;border:1px solid #ccd3df;border-radius:6px}button{color:white;background:#335c91;cursor:pointer}`],
})
export class ActivateInvitePage {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  name = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  async activate(): Promise<void> {
    this.loading.set(true); this.error.set(''); this.message.set('');
    try {
      const token = this.route.snapshot.queryParamMap.get('token');
      if (!token) throw new Error('Link de convite inválido.');
      await firstValueFrom(this.http.post(`${environment.apiBaseUrl}/auth/ativar-convite`, { token, nome: this.name, senha: this.password }));
      this.message.set('Acesso ativado. Entre com seu e-mail e senha.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Não foi possível ativar o convite.');
    } finally { this.loading.set(false); }
  }
}
