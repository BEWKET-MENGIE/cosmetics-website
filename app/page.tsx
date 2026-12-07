// app/page.tsx
import { HeroSection } from '@/components/Hero/HeroSection';
import { HeroFeaturedSlider } from '@/components/Hero/HeroFeaturedSlider';
import { HeroStats } from '@/components/Hero/HeroStats';
import { CategorySection } from '@/components/category/CategorySection';
import { WhyChooseUs } from '@/components/choose/WhyChooseUs';
import { Testimonials } from '@/components/testimonial/Testimonials';
import { Newsletter } from '@/components/news/Newsletter';
import { getCategories } from '@/server/catalog';
import { getTestimonials } from '@/server/content';

export default async function HomePage() {
  const [categories, testimonials] = await Promise.all([
    getCategories(),
    getTestimonials(),
  ]);

  return (
    <>
      <HeroSection />
      <HeroFeaturedSlider />
      <CategorySection limit={4} categories={categories} />
      <HeroStats />
      <WhyChooseUs showLink />
      <Testimonials limit={3} testimonials={testimonials} />
      <Newsletter />
    </>
  );
}