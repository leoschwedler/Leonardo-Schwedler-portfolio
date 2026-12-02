import { Component, inject } from '@angular/core';
import { Dock } from './dock/dock';
import { LaunchpadView } from './launchpad/launchpad';
import { MenuBar } from './menu-bar/menu-bar';
import { NeonCity } from './neon-city/neon-city';
import { Terminal } from './terminal/terminal';
import { Toast } from './core/services';

@Component({
  selector: 'app-root',
  imports: [NeonCity, MenuBar, Terminal, Dock, LaunchpadView],
  template: `
    <app-neon-city />
    <app-menu-bar />
    <main class="desk">
      <app-terminal />
    </main>
    <app-dock />
    <app-launchpad />
    @if (toast.message(); as msg) {
      <div class="toast" role="status">{{ msg }}</div>
    }
  `,
  styleUrl: './app.css',
})
export class App {
  protected readonly toast = inject(Toast);
}
