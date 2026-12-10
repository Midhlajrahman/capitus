import { getTestimonials } from "@/lib/cms";
import { Testimonials } from "./Testimonials";

/** "What our students say": loads the reviews from the backend (cached, refreshed on save). */
export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  return <Testimonials testimonials={testimonials} />;
}
