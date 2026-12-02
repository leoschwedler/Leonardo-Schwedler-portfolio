import { Pipe, PipeTransform } from '@angular/core';

export interface RichPart {
  text: string;
  bold?: boolean;
  code?: boolean;
}

/** Converte **negrito** e `código` das respostas da IA em partes, sem usar innerHTML. */
@Pipe({ name: 'rich' })
export class RichTextPipe implements PipeTransform {
  transform(value: string): RichPart[] {
    const out: RichPart[] = [];
    const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(value))) {
      if (m.index > last) out.push({ text: value.slice(last, m.index) });
      out.push(m[1] != null ? { text: m[1], bold: true } : { text: m[2], code: true });
      last = re.lastIndex;
    }
    if (last < value.length) out.push({ text: value.slice(last) });
    return out;
  }
}
