import { PawPrint, Cherry, Sprout, Crown, Coins, Smartphone, Gamepad2 } from 'lucide-react';

const ART = [[/adopt/i, PawPrint, '#db2777,#f472b6'], [/fruit/i, Cherry, '#b91c1c,#f97316'], [/garden/i, Sprout, '#047857,#22c55e'],
  [/limited/i, Crown, '#92400e,#f59e0b'], [/robux/i, Coins, '#4c1d95,#9333ea'], [/mobile/i, Smartphone, '#0e7490,#06b6d4']];

export default function GameArt({ game = '', size = 56 }) {
  const [, Icon, colors] = ART.find(a => a[0].test(game)) || [null, Gamepad2, '#1d4ed8,#7000e8'];
  return <span className="art" style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', borderRadius: 'inherit', color: '#fff', background: `linear-gradient(145deg,${colors})` }}><Icon size={size} strokeWidth={1.6} /></span>;
}
