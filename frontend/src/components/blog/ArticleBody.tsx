/**
 * Article text from the admin's rich-text editor, shown as HTML (styled by `.article-body` in globals.css).
 *
 * Safe to insert: the backend cleans this HTML on every save to the editor's own allowlist (paragraphs,
 * h2–h4, bold/italic/underline, lists, quotes, links with http/https/mailto/tel or site paths, tables) and
 * strips scripts, event handlers, styles and images (see BLOG_EDITOR in backend/content/models.py). It only ever
 * comes from our own API, server-side.
 */
export function ArticleBody({ html }: { html: string }) {
  return <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />;
}
