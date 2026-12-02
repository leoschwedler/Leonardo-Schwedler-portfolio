import {
  Component,
  DestroyRef,
  ElementRef,
  WritableSignal,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Actions, Agent, SceneBus, WindowState } from '../core/services';
import { NgTemplateOutlet } from '@angular/common';
import { RichTextPipe } from '../core/rich-text.pipe';
import * as P from '../core/profile.data';

type Tone = 'g' | 'b' | 'y' | 'p' | 'r' | 'muted';
interface Seg {
  text: string;
  tone?: Tone;
  bold?: boolean;
  cmd?: string;
}
type Section =
  | 'welcome'
  | 'help'
  | 'sobre'
  | 'stack'
  | 'ia'
  | 'contato'
  | 'experiencia'
  | 'formacao'
  | 'idiomas'
  | 'neofetch'
  | 'ls'
  | 'agent-intro';
type AnswerStatus = 'thinking' | 'streaming' | 'done' | 'stopped';
type Line =
  | { id: number; kind: 'prompt'; text: string; agent: boolean }
  | { id: number; kind: 'text'; segs: Seg[] }
  | { id: number; kind: 'section'; name: Section }
  | { id: number; kind: 'you'; text: string }
  | { id: number; kind: 'answer'; text: WritableSignal<string>; status: WritableSignal<AnswerStatus> };
type NewLine = Line extends infer L ? (L extends Line ? Omit<L, 'id'> : never) : never;

const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const FILES: Record<string, string> = {
  'sobre.md': 'sobre',
  'stack.json': 'stack',
  'ia.md': 'ia',
  'formacao.md': 'formacao',
  'idiomas.txt': 'idiomas',
  'contato.vcf': 'contato',
  'curriculo.pdf': 'curriculo',
  experiencia: 'experiencia',
  'experiencia/': 'experiencia',
};
const ALIASES: Record<string, string> = {
  experiência: 'experiencia',
  formação: 'formacao',
  currículo: 'curriculo',
  '?': 'help',
  ajuda: 'help',
  cls: 'clear',
  claude: 'leo-ia',
  leo: 'leo-ia',
  'leo-agent': 'leo-ia',
  chat: 'leo-ia',
  llm: 'leo-ia',
  ai: 'leo-ia',
  agent: 'leo-ia',
  ask: 'leo-ia',
  perguntar: 'leo-ia',
};
const SECTIONS: Section[] = ['help', 'sobre', 'stack', 'ia', 'contato', 'experiencia', 'formacao', 'idiomas', 'neofetch', 'ls'];
const COMMANDS = [...SECTIONS, 'leo-ia', 'clear', 'curriculo', 'cat', 'whoami', 'pwd', 'date', 'echo', 'sudo', 'exit'];

@Component({
  selector: 'app-terminal',
  imports: [RichTextPipe, NgTemplateOutlet],
  templateUrl: './terminal.html',
  styleUrl: './terminal.css',
})
export class Terminal {
  protected readonly P = P;
  protected readonly win = inject(WindowState);
  private readonly bus = inject(SceneBus);
  private readonly agent = inject(Agent);
  private readonly actions = inject(Actions);

  protected readonly lines = signal<Line[]>([]);
  protected readonly input = signal('');
  protected readonly chatActive = signal(false);
  protected readonly spinner = signal(SPIN[0]);
  protected readonly booting = signal(true);

  private readonly termEl = viewChild.required<ElementRef<HTMLElement>>('term');
  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl');
  private readonly windowEl = viewChild.required<ElementRef<HTMLElement>>('windowEl');

  private nextId = 0;
  private history: string[] = [];
  private hIdx = 0;
  private typing = false;
  private busy = false;
  private ctrl?: AbortController;
  private readonly reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly finePointer = matchMedia('(pointer: fine)').matches;

  constructor() {
    const last = new Date(Date.now() - 47 * 60 * 1000).toLocaleString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    this.push({ kind: 'text', segs: [{ text: `Último login: ${last} em ttys001`, tone: 'muted' }] });
    this.push({ kind: 'section', name: 'welcome' });
    this.push({ kind: 'prompt', text: 'help', agent: false });
    this.push({ kind: 'section', name: 'help' });

    const destroyRef = inject(DestroyRef);
    const focusSub = this.win.focus$.subscribe(() => setTimeout(() => this.focusInput(), 700));
    destroyRef.onDestroy(() => focusSub.unsubscribe());

    afterNextRender(() => {
      if (this.finePointer) this.focusInput();
      this.startTilt(destroyRef);
    });
  }

  /* ---------- Saída ---------- */

  private push(line: NewLine): Line {
    const full = { ...line, id: this.nextId++ } as Line;
    this.lines.update((l) => [...l, full]);
    this.scrollEnd();
    return full;
  }

  private scrollEnd(): void {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = this.termEl().nativeElement;
        el.scrollTop = el.scrollHeight;
      }),
    );
  }

  private focusInput(): void {
    this.inputEl().nativeElement.focus({ preventScroll: true });
  }

  protected onTermClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (!target.closest('button, a') && !getSelection()?.toString()) this.focusInput();
  }

  /* ---------- Entrada ---------- */

  protected onKeydown(e: KeyboardEvent): void {
    this.bus.key$.next(e.key);
    const el = e.target as HTMLInputElement;
    if (e.key === 'Enter') {
      const v = el.value;
      this.input.set('');
      el.value = '';
      if (v.trim()) this.history.push(v);
      this.hIdx = this.history.length;
      if (this.chatActive()) this.send(v);
      else this.exec(v);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.hIdx > 0) this.setInput(this.history[--this.hIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.hIdx < this.history.length - 1) this.setInput(this.history[++this.hIdx]);
      else {
        this.hIdx = this.history.length;
        this.setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this.complete(el.value);
    } else if (e.key === 'c' && e.ctrlKey && !getSelection()?.toString()) {
      e.preventDefault();
      this.setInput('');
      this.interrupt();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      this.lines.set([]);
    }
  }

  private setInput(v: string): void {
    this.input.set(v);
    this.inputEl().nativeElement.value = v;
  }

  private complete(value: string): void {
    const parts = value.toLowerCase().split(' ');
    const pool = parts.length > 1 ? Object.keys(FILES) : COMMANDS;
    const lastPart = parts[parts.length - 1];
    const hits = pool.filter((n) => n.startsWith(lastPart));
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0];
      this.setInput(parts.join(' ') + (parts.length === 1 ? ' ' : ''));
    } else if (hits.length > 1) {
      this.push({ kind: 'prompt', text: value, agent: this.chatActive() });
      this.push({ kind: 'text', segs: [{ text: hits.join('  '), tone: 'muted' }] });
    }
  }

  /** Digita o comando letra por letra (atalhos e links clicáveis) e executa. */
  protected run(cmd: string): void {
    if (this.typing) return;
    this.win.restore();
    if (this.finePointer) this.focusInput();
    this.typeInto(cmd, () => {
      this.history.push(cmd);
      this.hIdx = this.history.length;
      if (this.chatActive()) {
        if (cmd === 'leo-ia') return;
        this.endChat(true);
      }
      this.exec(cmd);
    });
  }

  private typeInto(text: string, done: () => void): void {
    if (this.reduce) {
      done();
      return;
    }
    this.typing = true;
    let i = 0;
    const step = () => {
      this.setInput(text.slice(0, ++i));
      this.bus.key$.next(text[i - 1]);
      if (i < text.length) setTimeout(step, 30 + Math.random() * 40);
      else
        setTimeout(() => {
          this.setInput('');
          this.bus.key$.next('Enter');
          this.typing = false;
          done();
        }, 120);
    };
    step();
  }

  /* ---------- Shell ---------- */

  private exec(raw: string): void {
    const line = raw.trim();
    this.push({ kind: 'prompt', text: line, agent: false });
    if (!line) return;
    this.bus.ingest$.next(line);
    const [first, ...args] = line.split(/\s+/);
    const cmd = ALIASES[first.toLowerCase()] ?? first.toLowerCase();

    if (cmd === 'clear') {
      this.lines.set([]);
      return;
    }
    if (cmd === 'leo-ia') {
      this.startChat(args.join(' ').replace(/^["']|["']$/g, ''));
      return;
    }
    if (cmd === 'curriculo') {
      this.actions.downloadCv();
      this.push({
        kind: 'text',
        segs: [
          { text: '↓ ', tone: 'g' },
          { text: 'Baixando ' },
          { text: P.CV_FILE, tone: 'y' },
        ],
      });
      return;
    }
    if (cmd === 'cat' || cmd === 'cd' || cmd === 'open') {
      const target = FILES[(args[0] ?? '').toLowerCase()];
      if (target) this.exec(target === 'curriculo' ? 'curriculo' : target);
      else this.push({ kind: 'text', segs: [{ text: `${cmd}: `, tone: 'r' }, { text: `${args[0] ?? ''}: arquivo não encontrado. Tente ` }, { text: 'ls', cmd: 'ls' }] });
      return;
    }
    if ((SECTIONS as string[]).includes(cmd)) {
      this.push({ kind: 'section', name: cmd as Section });
      return;
    }
    switch (cmd) {
      case 'whoami':
        return void this.push({ kind: 'text', segs: [{ text: `${P.NAME.toLowerCase()}, ${P.ROLE}` }] });
      case 'pwd':
        return void this.push({ kind: 'text', segs: [{ text: '/Users/leonardo/portfolio' }] });
      case 'date':
        return void this.push({ kind: 'text', segs: [{ text: new Date().toLocaleString('pt-BR') }] });
      case 'echo':
        return void this.push({ kind: 'text', segs: [{ text: args.join(' ') }] });
      case 'sudo':
        if (args[0] === 'contratar') {
          this.push({ kind: 'text', segs: [{ text: 'Senha aceita. ', tone: 'g' }, { text: 'Excelente decisão. Abrindo contato...' }] });
          this.push({ kind: 'section', name: 'contato' });
        } else this.push({ kind: 'text', segs: [{ text: 'sudo: ', tone: 'r' }, { text: 'tente ' }, { text: 'sudo contratar', tone: 'y' }] });
        return;
      case 'exit':
        this.push({ kind: 'text', segs: [{ text: '[Processo concluído]', tone: 'muted' }] });
        setTimeout(() => this.win.minimize(), 300);
        return;
    }
    this.push({
      kind: 'text',
      segs: [
        { text: 'zsh: command not found: ', tone: 'r' },
        { text: cmd + '\nDigite ' },
        { text: 'help', cmd: 'help' },
        { text: ' para ver os comandos.' },
      ],
    });
  }

  /* ---------- leo-agent (comando leo-ia) ---------- */

  private startChat(first?: string): void {
    this.chatActive.set(true);
    this.push({ kind: 'section', name: 'agent-intro' });
    if (first) this.send(first);
  }

  private endChat(silent = false): void {
    this.ctrl?.abort();
    this.chatActive.set(false);
    if (!silent)
      this.push({
        kind: 'text',
        segs: [
          { text: 'Sessão do leo-agent encerrada. Você voltou ao shell. Digite ', tone: 'muted' },
          { text: 'help', cmd: 'help' },
          { text: ' para ver os comandos.', tone: 'muted' },
        ],
      });
  }

  private interrupt(): void {
    if (this.busy) {
      this.ctrl?.abort();
      return;
    }
    this.push({ kind: 'text', segs: [{ text: '^C', tone: 'muted' }] });
    if (this.chatActive()) this.endChat();
  }

  protected ask(question: string): void {
    this.win.restore();
    if (this.busy || this.typing) return;
    if (this.finePointer) this.focusInput();
    if (!this.chatActive()) {
      this.push({ kind: 'prompt', text: 'leo-ia', agent: false });
      this.startChat();
    }
    this.typeInto(question, () => this.send(question));
  }

  private async send(raw: string): Promise<void> {
    const q = raw.trim();
    if (!q || this.busy) return;
    const low = q.toLowerCase();
    if (['/sair', 'sair', 'exit', 'quit', '/exit', '/quit', 'q'].includes(low)) {
      this.push({ kind: 'you', text: q });
      this.endChat();
      return;
    }
    if (['/limpar', '/clear', 'clear', 'limpar'].includes(low)) {
      this.lines.set([]);
        return;
    }

    this.push({ kind: 'you', text: q });
    this.bus.ingest$.next(q);
    const text = signal('');
    const status = signal<AnswerStatus>('thinking');
    this.push({ kind: 'answer', text, status });

    let f = 0;
    const spin = setInterval(() => this.spinner.set(SPIN[++f % SPIN.length]), 80);
    const onText = (t: string) => {
      if (status() === 'thinking') status.set('streaming');
      text.set(t);
      this.bus.key$.next('x');
      this.scrollEnd();
    };

    this.busy = true;
    this.ctrl = new AbortController();
    try {
      const answer = await this.agent.ask(q, onText, this.ctrl.signal);
      text.set(answer);
      status.set('done');
    } catch (e) {
      if (this.ctrl.signal.aborted) {
        status.set('stopped');
      } else {
        throw e;
      }
    } finally {
      clearInterval(spin);
      this.busy = false;
      this.scrollEnd();
    }
  }

  /* ---------- Cópia e inclinação 3D da janela ---------- */

  protected copyEmail(): void {
    this.actions.copy(P.EMAIL);
  }

  private startTilt(destroyRef: DestroyRef): void {
    if (this.reduce || !this.finePointer) return;
    let mx = 0,
      my = 0,
      rx = 0,
      ry = 0,
      raf = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    };
    addEventListener('pointermove', onMove, { passive: true });
    const el = this.windowEl().nativeElement;
    const loop = () => {
      const on = !this.win.maximized();
      rx += ((on ? -my * 3 : 0) - rx) * 0.06;
      ry += ((on ? mx * 4 : 0) - ry) * 0.06;
      el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
    });
  }

  protected onBootEnd(): void {
    this.booting.set(false);
  }
}
