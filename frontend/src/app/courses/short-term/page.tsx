import { CourseTypePage, courseTypeMetadata } from "@/components/courses/CourseTypePage";

export const metadata = courseTypeMetadata("short_term");

export default function ShortTermCoursesPage() {
  return <CourseTypePage type="short_term" />;
}
