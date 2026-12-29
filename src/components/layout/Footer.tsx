import { businessInfo } from '@/data/business';

export function Footer() {
  return (
    <footer className="bg-nuit px-6 pb-12 pt-10 text-center text-sm text-gris-nuit">
      <p>
        © {new Date().getFullYear()} {businessInfo.name}
      </p>
    </footer>
  );
}
