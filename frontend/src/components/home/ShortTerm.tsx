import { getCourses } from "@/lib/cms";
import { ShortTermList } from "./ShortTermList";

/** Short-term courses section; the list comes from Django admin (Courses → type "Short-term course"). */
export async function ShortTerm() {
  const { shortTerm, categories } = await getCourses();
  if (shortTerm.length === 0) return null;
  return <ShortTermList courses={shortTerm} categories={categories} />;
}
