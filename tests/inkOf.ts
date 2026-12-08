// The inks of a part's type, read off its markup as the page's own CSS would resolve them (src/ui/type/css.ts):
// each run of text takes the colour of the nearest element above it that sets one (a role's class, a unit's class,
// the `white` piece), and that element's share of white is its own `--type-white` (written on it, else its class's,
// else the one it inherits). For tests: a screen's stated limit is held to what its type is drawn in.
import styles from '../src/ui/type/type.module.css';
import { TYPE_ROLES, type TypeRoleName } from '../src/ui/type/roles';
import { PICTURE_WHITE } from '../src/ui/type/settings';

/** A share of white, 0 to 1, or a colour as written (`#9ad6ff`). */
export type InkRead = number | string;
export interface TextInk { text: string; ink: InkRead | null }

const VOID = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'wbr', 'source', 'area', 'col', 'embed', 'track']);
const NOT_TYPE = new Set(['title', 'desc', 'style', 'script']);
const ROLE_NAMES = Object.keys(TYPE_ROLES) as TypeRoleName[];
interface Open { tag: string; classes: string[]; style: Record<string, string> }

const attribute = (attributes: string, name: string): string | null => {
  const found = attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return found ? found[1]! : null;
};
function styleOf(text: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const piece of (text ?? '').split(';')) {
    const at = piece.indexOf(':');
    if (at > 0) out[piece.slice(0, at).trim()] = piece.slice(at + 1).trim();
  }
  return out;
}
/** The type's own classes as the page carries them, back to their names: another module's `label` is not the type's. */
const TYPE_CLASS = new Map([...Object.keys(TYPE_ROLES), 'lit', 'readingUnit', 'white'].map((name) => [(styles as Record<string, string>)[name]!, name]));
const plain = (name: string): string => TYPE_CLASS.get(name) ?? '';
/** Told aloud and never drawn (`Spoken` of src/ui/screens/shared/Type.tsx). */
const unseen = (open: Open): boolean => open.style['clip-path'] === 'inset(50%)';

/** What an element's own classes say of its colour: a role's, a unit's, the `white` piece's; null where it sets none. */
function ownInk(open: Open): { colour?: string; share?: number; inherits?: boolean } | null {
  const names = open.classes.map(plain);
  const lit = names.includes('lit');
  for (const name of names) {
    if (name === 'readingUnit') return { share: TYPE_ROLES.reading.unitWhite ?? TYPE_ROLES.reading.white };
    if (name === 'white') return { inherits: true };
    if ((ROLE_NAMES as string[]).includes(name)) {
      const role = TYPE_ROLES[name as TypeRoleName];
      if (role.colour !== undefined) return { colour: role.colour };
      const rest = (PICTURE_WHITE as Partial<Record<TypeRoleName, number>>)[name as TypeRoleName] ?? role.white;
      return { share: lit && role.litWhite !== undefined ? role.litWhite : rest };
    }
  }
  return null;
}

/** Every run of text in the markup with the ink it is drawn in; `ink` null where no element above it sets one of the type's. */
export function inksOf(html: string): TextInk[] {
  const out: TextInk[] = [];
  const stack: Open[] = [];
  const token = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s[^<>]*)?)>|([^<]+)/g;
  let found: RegExpExecArray | null;
  while ((found = token.exec(html)) !== null) {
    if (found[4] !== undefined) {
      const text = found[4].replace(/&[a-z#0-9]+;/gi, 'x').trim();
      if (text === '' || stack.some((open) => NOT_TYPE.has(open.tag) || unseen(open))) continue;
      let ink: InkRead | null = null;
      for (let i = stack.length - 1; i >= 0 && ink === null; i -= 1) {
        const open = stack[i]!;
        if (open.style.color !== undefined) { ink = open.style.color; break; }
        const own = ownInk(open);
        if (own === null) continue;
        if (own.colour !== undefined) { ink = own.colour; break; }
        // The share: written on the element, else its class's, else the nearest one above.
        if (open.style['--type-white'] !== undefined) ink = Number(open.style['--type-white']);
        else if (own.share !== undefined) ink = own.share;
        else {
          for (let j = i - 1; j >= 0 && ink === null; j -= 1) {
            const above = stack[j]!;
            const share = above.style['--type-white'] !== undefined ? Number(above.style['--type-white']) : ownInk(above)?.share;
            if (share !== undefined) ink = share;
          }
          break;
        }
      }
      out.push({ text, ink });
      continue;
    }
    const [, closing, tag, attributes] = found;
    if (closing) { stack.pop(); continue; }
    const selfClosed = attributes!.trimEnd().endsWith('/');
    if (VOID.has(tag!.toLowerCase()) || selfClosed) continue;
    stack.push({ tag: tag!.toLowerCase(), classes: (attribute(attributes!, 'class') ?? '').split(/\s+/).filter(Boolean), style: styleOf(attribute(attributes!, 'style')) });
  }
  return out;
}
