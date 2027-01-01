export default function Footer() {
  return (
    <footer className="mt-16 pt-8 border-t border-white/10 pb-4">
      <div dir="ltr" className="flex items-baseline gap-1.5 justify-end w-full mb-4">
        <img src="/works/logo-light.svg" alt="Hodaya nails" className="h-12 w-auto" />
        <span className="text-[10px] font-sans font-bold tracking-[0.2em] text-brand-soft uppercase">nails</span>
      </div>
      <div className="text-sm text-gray-400 space-y-1 mb-4">
        <p>ירושלים</p>
        <p dir="ltr" className="text-right">053-824-5057</p>
        <p>בתיאום מראש</p>
      </div>
      <p className="text-xs text-gray-600">© {new Date().getFullYear()} Hodaya nails</p>
    </footer>
  );
}
