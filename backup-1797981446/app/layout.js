import 'sweetalert2/dist/sweetalert2.min.css';
import './globals.css';
import Nav from './nav';
export const metadata = { title: 'QuickSellZone' };
export default function Layout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><body>
      <div className="intro" aria-hidden="true"><b>QuickSellZone</b><i /></div>
      <Nav />
      <main>{children}</main>
      <footer>QuickSellZone. Not affiliated with or endorsed by Roblox Corporation.</footer>
    </body></html>
  );
}
