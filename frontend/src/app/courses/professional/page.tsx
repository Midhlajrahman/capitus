import { CourseTypePage } from "@/components/courses/CourseTypePage";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("courses-professional");

export default function ProfessionalCoursesPage() {
  return <CourseTypePage type="professional" />;
}
