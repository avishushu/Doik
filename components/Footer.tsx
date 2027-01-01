export default function Footer() {
  return (
    <footer className="mt-16 pt-8 border-t border-white/10 pb-4">
      <img src="/works/logo-light.svg" alt="Hodaya nails" className="h-20 w-auto mx-auto mb-4" />
      <div className="text-sm text-gray-400 space-y-1 mb-4">
        <p>ירושלים</p>
        <p dir="ltr" className="text-right">053-824-5057</p>
        <p>בתיאום מראש</p>
      </div>
      <p className="text-xs text-gray-600">© {new Date().getFullYear()} Hodaya nails</p>
    </footer>
  );
}
