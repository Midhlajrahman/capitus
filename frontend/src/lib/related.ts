import type { BlogPost, BlogPostDetail, Course } from "./cms";

/**
 * Up to three other articles for the end of an article: the closest one on the same topic, then the next ones in the
 * list (starting again at the newest). Going round the list means every article is linked from others, also old ones.
 */
export function relatedPosts(post: BlogPost, all: BlogPost[]): BlogPost[] {
  const at = all.findIndex((p) => p.slug === post.slug);
  const next = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))];
  const sameTopic = next.find((p) => p.topic === post.topic);
  const [first, second, third] = next;
  const picks = [first, second, sameTopic ?? third, third].filter((p) => p !== undefined);
  return [...new Set(picks)].slice(0, 3);
}

/** Text with course names written one way: "CMA (USA)" → "CMA USA", "CMA (IND)" → "CMA India". */
const plain = (html: string) =>
  html
    .replace(/<[^>]*>|&[a-z#0-9]+;|[()]/gi, " ")
    .replace(/\bIND\b/g, "India")
    .replace(/\s+/g, " ");

/** The courses an article is about: those named in its title or topic, otherwise those named in its text. */
export function mentionedCourses(post: BlogPostDetail, courses: Course[]): Course[] {
  const namedIn = (text: string) => courses.filter((c) => ` ${text.replace(/[^\w]+/g, " ")} `.includes(` ${c.shortTitle} `));
  const main = namedIn(plain(`${post.title} ${post.topic}`));
  return main.length > 0 ? main : namedIn(plain(post.body));
}
