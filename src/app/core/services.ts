import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { CV_FILE, answer } from './profile.data';

/** Eventos do terminal que animam a cena 3D do fundo. */
@Injectable({ providedIn: 'root' })
export class SceneBus {
  readonly key$ = new Subject<string>();
  readonly ingest$ = new Subject<string>();
}

/** Estado da janela do Terminal (minimizada ou maximizada). */
@Injectable({ providedIn: 'root' })
export class WindowState {
  readonly minimized = signal(false);
  readonly maximized = signal(false);
  readonly focus$ = new Subject<void>();

  minimize(): void {
    this.minimized.set(true);
  }
  restore(): void {
    this.minimized.set(false);
  }
  toggleMax(): void {
    this.maximized.update((v) => !v);
  }
}

/** Launchpad (menu de projetos em tela cheia). */
@Injectable({ providedIn: 'root' })
export class Launchpad {
  readonly open = signal(false);
  toggle(): void {
    this.open.update((v) => !v);
  }
  close(): void {
    this.open.set(false);
  }
}

@Injectable({ providedIn: 'root' })
export class Toast {
  readonly message = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(msg: string): void {
    clearTimeout(this.timer);
    this.message.set(msg);
    this.timer = setTimeout(() => this.message.set(null), 2400);
  }
}

@Injectable({ providedIn: 'root' })
export class Actions {
  constructor(private readonly toast: Toast) {}

  async copy(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      this.toast.show(`Copiado: ${text}`);
      return true;
    } catch {
      this.toast.show(`Não deu para copiar. O e-mail é ${text}`);
      return false;
    }
  }

  downloadCv(): void {
    const a = document.createElement('a');
    a.href = CV_FILE;
    a.download = 'Curriculo-Leonardo-Schwedler.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    this.toast.show('Baixando o currículo');
  }
}

/**
 * leo-agent: responde com as respostas prontas de profile.data.ts, escolhidas por palavras-chave,
 * e simula a digitação em streaming.
 */
@Injectable({ providedIn: 'root' })
export class Agent {
  ask(question: string, onText: (t: string) => void, signal: AbortSignal): Promise<string> {
    return this.fakeStream(answer(question), onText, signal);
  }

  private fakeStream(full: string, onText: (t: string) => void, signal: AbortSignal): Promise<string> {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const parts = full.split(/(\s+)/);
    return new Promise((resolve, reject) => {
      let i = 0;
      let acc = '';
      const step = () => {
        if (signal.aborted) return reject(Object.assign(new Error('aborted'), { partial: acc }));
        if (i >= parts.length) return resolve(acc);
        acc += parts[i++];
        onText(acc);
        setTimeout(step, reduce ? 0 : 22 + Math.random() * 38);
      };
      setTimeout(step, reduce ? 0 : 450);
    });
  }
}
