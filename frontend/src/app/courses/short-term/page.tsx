import { CourseTypePage } from "@/components/courses/CourseTypePage";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("courses-short-term");

export default function ShortTermCoursesPage() {
  return <CourseTypePage type="short_term" />;
}
