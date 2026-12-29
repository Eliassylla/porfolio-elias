import { businessInfo } from '@/data/business';

export function Footer() {
  return (
    // Sur téléphone, la barre flotte en bas : le texte reste au-dessus d'elle.
    <footer className="px-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-16 text-center text-sm text-gris md:pb-12 md:pt-24">
      <p>
        © {new Date().getFullYear()} {businessInfo.name}
      </p>
    </footer>
  );
}
