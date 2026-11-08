import Link from "next/link";

const INSTAGRAM_URL = "https://instagram.com/cobacobarun";
const EMAIL_URL = "mailto:admin@cobacobarun.id";
const WHATSAPP_URL = "https://wa.me/6281234567890";

export function Footer() {
  return (
    <footer className="border-t border-line bg-carbon text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-lg font-black uppercase tracking-tight text-volt">
            Coba Coba <span className="text-crimson">Run</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Lari 5K, 10K, Half Marathon, dan Full Marathon. 25 September 2026,
            GBK Plaza Timur, Jakarta.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted">Ikuti Kami</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" data-testid="footer-instagram" className="hover:text-volt">
                Instagram @cobacobarun
              </a>
            </li>
            <li>
              <a href={EMAIL_URL} data-testid="footer-email" className="hover:text-volt">
                admin@cobacobarun.id
              </a>
            </li>
            <li>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp" className="hover:text-volt">
                WhatsApp Customer Service
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted">Navigasi</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/register" className="hover:text-volt">Daftar Sekarang</Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-volt">FAQ</Link>
            </li>
            <li>
              <Link href="/ordal/login" className="hover:text-volt">Admin</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line px-4 py-4 text-center text-xs text-muted">
        © 2026 Coba Coba Run. Acara hanya untuk keperluan demo.
      </div>
    </footer>
  );
}
