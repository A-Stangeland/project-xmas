// Lenker som starter med «/» får base-stien (/project-xmas) foran seg,
// slik at vi kan skrive [Reise](/reise/) i Markdown.
import { visit } from 'unist-util-visit';

export default function remarkBaseLinks({ base = '' } = {}) {
  const prefix = base.replace(/\/$/, '');
  return (tree) => {
    visit(tree, 'link', (node) => {
      if (node.url.startsWith('/') && !node.url.startsWith('//') && !node.url.startsWith(prefix + '/')) {
        node.url = prefix + node.url;
      }
    });
  };
}
