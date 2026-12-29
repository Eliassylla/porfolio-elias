import { SEOHead } from '@/components/seo/SEOHead';
import { Intro } from '@/sections/accueil/Intro';
import { Phrases } from '@/sections/accueil/Phrases';
import { Services } from '@/sections/accueil/Services';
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
      <Phrases />
      <Services />
    </>
  );
}
