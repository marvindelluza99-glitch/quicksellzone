import 'sweetalert2/dist/sweetalert2.min.css';
import './globals.css';
import './polish.css';
import Link from 'next/link';
import Nav from './nav';
import Site from './site';
export const metadata = { title: 'QuickSellZone', description: 'A convenient marketplace for your Roblox essentials.' };
export default function Layout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;800&family=Inter:wght@400;500;600&display=swap" /></head>
      <body>
        <div className="intro" aria-hidden="true"><img src="/logo-white.png" alt="" /><b>QuickSell<em>Zone</em></b><small>Made to move at your speed.</small><i /></div>
        <Nav />
        <main>{children}</main>
        <Site />
        <footer>
          <div className="cols">
            <div><h3><img src="/logo-white.png" alt="" />QuickSell<em>Zone</em></h3><p>A convenient marketplace for your Roblox essentials.</p></div>
            <div><h4>Explore</h4><Link href="/">Home</Link><Link href="/store">Store</Link><Link href="/dashboard">Dashboard</Link></div>
            <div><h4>Learn</h4><Link href="/#how">How it works</Link><Link href="/#about">About us</Link><Link href="/#faq">FAQ</Link></div>
          </div>
          <p className="legal">© 2026 QuickSellZone. Not affiliated with or endorsed by Roblox Corporation.</p>
        </footer>
      </body>
    </html>
  );
}
