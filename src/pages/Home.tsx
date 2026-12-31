import { SEOHead } from '@/components/seo/SEOHead';
import { Intro } from '@/sections/accueil/Intro';
import { Passage } from '@/sections/accueil/Passage';
import { Question } from '@/sections/accueil/Question';
import { businessInfo } from '@/data/business';

// Le nouvel accueil : specs/015-nouvel-accueil/spec.md. Les anciennes sections restent
// dans src/sections, sans être affichées.
export default function Home() {
  return (
    <>
      <SEOHead
        title={businessInfo.seo.home.title}
        description={businessInfo.seo.home.description}
        image={businessInfo.seo.ogImage}
      />
      <Intro />
      <Passage />
      <Question />
    </>
  );
}
