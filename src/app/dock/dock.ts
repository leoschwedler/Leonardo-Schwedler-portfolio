import { Component, inject, signal } from '@angular/core';
import { Actions, Launchpad, WindowState } from '../core/services';
import { EMAIL, LINKEDIN_URL } from '../core/profile.data';

@Component({
  selector: 'app-dock',
  templateUrl: './dock.html',
  styleUrl: './dock.css',
  host: {
    '(pointermove)': 'magnify($event)',
    '(pointerleave)': 'reset()',
    'aria-label': 'Dock',
    role: 'navigation',
  },
})
export class Dock {
  private readonly win = inject(WindowState);
  private readonly actions = inject(Actions);
  protected readonly linkedin = LINKEDIN_URL;
  /** Escala de cada ícone (ampliação ao passar o mouse, como no macOS). */
  protected readonly scale = signal([1, 1, 1, 1, 1]);
  protected readonly launchpad = inject(Launchpad);
  protected readonly hop = signal(false);
  private readonly enabled =
    matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  protected magnify(e: PointerEvent): void {
    if (!this.enabled) return;
    const apps = (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.app');
    this.scale.set(
      [...apps].map((a) => {
        const r = a.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        return 1 + 0.5 * Math.max(0, 1 - d / 120);
      }),
    );
  }

  protected reset(): void {
    this.scale.set([1, 1, 1, 1, 1]);
  }

  protected openTerminal(): void {
    if (this.win.minimized()) {
      this.hop.set(true);
      setTimeout(() => this.win.restore(), 450);
    }
    this.win.focus$.next();
  }

  protected copyEmail(): void {
    this.actions.copy(EMAIL);
  }

  protected downloadCv(): void {
    this.actions.downloadCv();
  }
}
