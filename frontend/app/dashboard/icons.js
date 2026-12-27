const Icon = ({ color, children }) => <svg width="24" height="24" viewBox="0 0 24 24" fill={color} aria-hidden="true">{children}</svg>;
export const ChatIcon = () => (<Icon color="#2563eb">
  <path d="M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-5.2 3.9A.5.5 0 0 1 6 21.500V18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" />
  <path d="M7 8.500h10M7 12.500h6" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" /></Icon>);
export const BellIcon = () => (<Icon color="#f59e0b">
  <path d="M12 2a1.500 1.500 0 0 1 1.500 1.500v.7A6.500 6.500 0 0 1 18.500 10.500c0 3.700.9 5.200 1.900 6.200a.8.8 0 0 1-.6 1.400H4.200a.8.8 0 0 1-.6-1.400c1-1 1.900-2.500 1.900-6.200a6.500 6.500 0 0 1 5-6.300v-.7A1.500 1.500 0 0 1 12 2z" />
  <path d="M9.500 19.500h5a2.500 2.500 0 0 1-5 0z" /></Icon>);
