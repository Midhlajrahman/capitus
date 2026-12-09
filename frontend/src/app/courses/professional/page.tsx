import { CourseTypePage, courseTypeMetadata } from "@/components/courses/CourseTypePage";

export const metadata = courseTypeMetadata("professional");

export default function ProfessionalCoursesPage() {
  return <CourseTypePage type="professional" />;
}
