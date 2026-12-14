/**
 * Closes gaps in the heading levels (the page title is the h1): an article that starts with "Heading 3", or goes from
 * "Heading 2" straight to "Heading 4", gets h2 → h3 → h4 so Google and screen readers see a correct outline.
 */
function orderedHeadings(html: string): string {
  const open: number[] = []; // levels, as written, of the headings the current one sits under
  return html.replace(/<(\/?)h([2-6])(?=[\s>])/gi, (_, slash: string, digit: string) => {
    if (!slash) {
      const level = Number(digit);
      while (open.length > 0 && open[open.length - 1] >= level) open.pop();
      open.push(level);
    }
    return `<${slash}h${open.length + 1}`;
  });
}

/**
 * Article text from the admin's rich-text editor, shown as HTML (styled by `.article-body` in globals.css).
 *
 * Safe to insert: the backend cleans this HTML on every save to the editor's own allowlist (paragraphs,
 * h2–h4, bold/italic/underline, lists, quotes, links with http/https/mailto/tel or site paths, tables) and
 * strips scripts, event handlers, styles and images (see BLOG_EDITOR in backend/content/models.py). It only ever
 * comes from our own API, server-side.
 */
export function ArticleBody({ html }: { html: string }) {
  return <div className="article-body" dangerouslySetInnerHTML={{ __html: orderedHeadings(html) }} />;
}
