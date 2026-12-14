// Viser [TBD: …] som en tydelig plassholder (samme stil som i YAML-dataene).
import { visit, SKIP } from 'unist-util-visit';

const RE = /\[TBD[^\]]*\]/g;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function remarkTbd() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || !RE.test(node.value)) return;
      RE.lastIndex = 0;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(RE)) {
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
        parts.push({ type: 'html', value: `<span class="tbd" title="Ikke avklart ennå">${esc(m[0].slice(1, -1))}</span>` });
        last = m.index + m[0].length;
      }
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}
