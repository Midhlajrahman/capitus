import { getTestimonials } from "@/lib/cms";
import { Testimonials } from "./Testimonials";

/** "What our students say": loads the reviews from the backend (cached, refreshed on save). Hidden while the admin has none. */
export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;
  return <Testimonials testimonials={testimonials} />;
}
