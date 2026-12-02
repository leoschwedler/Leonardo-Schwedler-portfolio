import { Component, DestroyRef, inject, signal } from '@angular/core';
import { LOCATION } from '../core/profile.data';

@Component({
  selector: 'app-menu-bar',
  template: `
    <div class="left">
      <b>Terminal</b>
    </div>
    <div class="right">
      <span class="opt">{{ location }}</span>
      <span>{{ clock() }}</span>
    </div>
  `,
  styles: `
    :host {
      position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; height: 28px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
      background: rgba(10, 12, 24, .6); backdrop-filter: blur(20px) saturate(1.4); -webkit-backdrop-filter: blur(20px) saturate(1.4);
      font-size: 13px; color: #EDEFF2;
    }
    .left, .right { display: flex; gap: 18px; align-items: center; white-space: nowrap; overflow: hidden; }
    b { font-weight: 600; }
    @media (max-width: 700px) { .opt { display: none; } }
  `,
})
export class MenuBar {
  protected readonly location = LOCATION;
  protected readonly clock = signal(this.now());

  constructor() {
    const id = setInterval(() => this.clock.set(this.now()), 20_000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  private now(): string {
    return new Date()
      .toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
      .replace(/\./g, '');
  }
}
