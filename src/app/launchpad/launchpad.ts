import { Component, ElementRef, effect, inject, signal, computed, viewChild } from '@angular/core';
import { Launchpad } from '../core/services';
import { PROJECTS } from '../core/profile.data';

/** Menu de projetos em tela cheia, no estilo do Launchpad do macOS. */
@Component({
  selector: 'app-launchpad',
  templateUrl: './launchpad.html',
  styleUrl: './launchpad.css',
  host: { '(document:keydown.escape)': 'pad.close()' },
})
export class LaunchpadView {
  protected readonly pad = inject(Launchpad);
  protected readonly query = signal('');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly fine = matchMedia('(pointer: fine)').matches;

  protected readonly all = PROJECTS;
  protected readonly items = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.all.filter((p) => p.name.toLowerCase().includes(q)) : this.all;
  });

  constructor() {
    effect(() => {
      if (this.pad.open()) {
        this.query.set('');
        if (this.fine) setTimeout(() => this.search()?.nativeElement.focus());
      }
    });
  }

  protected backdrop(e: Event): void {
    if (!(e.target as HTMLElement).closest('.proj, .search')) this.pad.close();
  }

  protected enter(): void {
    const first = this.items()[0];
    if (first) {
      window.open(first.url, '_blank', 'noopener');
      this.pad.close();
    }
  }
}
