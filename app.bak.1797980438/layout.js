import './globals.css';
export const metadata = { title: 'QuickSellZone' };
export default function Layout({ children }) {
  return (
    <html lang="en"><body>
      <nav><b>QuickSellZone</b><a href="/">Shop</a><a href="/account">My account</a><a href="/admin">Admin</a></nav>
      <main>{children}</main>
    </body></html>
  );
}
