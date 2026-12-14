// Gjør :::warning[Tittel] … ::: (remark-directive) om til en admonition-boks.
import { visit } from 'unist-util-visit';

const TYPES = {
  abstract: 'Kort fortalt',
  info: 'Til info',
  tip: 'Tips',
  warning: 'Viktig',
  note: 'Merk',
};

export default function remarkAdmonitions() {
  return (tree, file) => {
    visit(tree, (node) => {
      if (node.type === 'containerDirective') {
        if (!(node.name in TYPES)) {
          file.fail(`Ukjent boks ":::${node.name}". Bruk en av: ${Object.keys(TYPES).join(', ')}`, node);
        }
        // Tittelen kommer som første avsnitt med data.directiveLabel
        let title = TYPES[node.name];
        const first = node.children[0];
        if (first && first.data && first.data.directiveLabel) {
          node.children.shift();
          title = first.children.map((c) => ('value' in c ? c.value : '')).join('');
        }
        node.data = {
          hName: 'aside',
          hProperties: { className: ['admonition', `admonition-${node.name}`] },
        };
        node.children.unshift({
          type: 'paragraph',
          data: { hProperties: { className: ['admonition-title'] } },
          children: [{ type: 'text', value: title }],
        });
      } else if (node.type === 'textDirective' || node.type === 'leafDirective') {
        // Ikke ment som direktiv (f.eks. «kl. 14:30»): skriv teksten tilbake som den var.
        const text = node.type === 'textDirective' ? `:${node.name}` : `::${node.name}`;
        node.type = 'text';
        node.value = text + (node.children?.length ? `[${node.children.map((c) => c.value ?? '').join('')}]` : '');
        delete node.children;
      }
    });
  };
}
