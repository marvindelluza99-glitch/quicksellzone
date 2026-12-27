'use client';
import SHAPES from './phmap';

// Approximate province centres: name,lat,lng
const PH = `Metro Manila,14.6,121.0|Abra,17.6,120.75|Agusan del Norte,9.0,125.5|Agusan del Sur,8.5,125.8|Aklan,11.6,122.2|Albay,13.2,123.65|Antique,11.2,122.0|Apayao,18.0,121.2|Aurora,15.8,121.5|Basilan,6.55,122.0|Bataan,14.65,120.45|Batanes,20.45,121.97|Batangas,13.85,121.05|Benguet,16.55,120.7|Biliran,11.6,124.45|Bohol,9.85,124.15|Bukidnon,8.0,125.0|Bulacan,14.9,120.95|Cagayan,18.0,121.75|Camarines Norte,14.15,122.75|Camarines Sur,13.65,123.3|Camiguin,9.17,124.72|Capiz,11.4,122.65|Catanduanes,13.75,124.25|Cavite,14.25,120.87|Cebu,10.35,123.8|Cotabato,7.2,124.9|Davao de Oro,7.55,126.0|Davao del Norte,7.55,125.7|Davao del Sur,6.8,125.35|Davao Occidental,6.1,125.55|Davao Oriental,7.3,126.4|Dinagat Islands,10.1,125.6|Eastern Samar,11.5,125.5|Guimaras,10.6,122.6|Ifugao,16.8,121.2|Ilocos Norte,18.15,120.7|Ilocos Sur,17.3,120.55|Iloilo,11.0,122.55|Isabela,17.0,121.8|Kalinga,17.45,121.35|La Union,16.6,120.4|Laguna,14.2,121.35|Lanao del Norte,8.05,124.0|Lanao del Sur,7.85,124.35|Leyte,11.0,124.85|Maguindanao,7.05,124.45|Marinduque,13.4,121.95|Masbate,12.25,123.55|Misamis Occidental,8.35,123.7|Misamis Oriental,8.6,124.75|Mountain Province,17.05,121.1|Negros Occidental,10.3,123.0|Negros Oriental,9.65,123.0|Northern Samar,12.4,124.65|Nueva Ecija,15.6,121.0|Nueva Vizcaya,16.3,121.15|Occidental Mindoro,13.0,120.9|Oriental Mindoro,13.0,121.3|Palawan,9.85,118.75|Pampanga,15.05,120.65|Pangasinan,15.9,120.35|Quezon,14.0,121.9|Quirino,16.3,121.55|Rizal,14.6,121.25|Romblon,12.55,122.28|Samar,11.8,125.0|Sarangani,6.0,125.1|Siquijor,9.2,123.55|Sorsogon,12.85,123.95|South Cotabato,6.3,124.85|Southern Leyte,10.3,125.05|Sultan Kudarat,6.55,124.5|Sulu,6.0,121.05|Surigao del Norte,9.6,125.7|Surigao del Sur,8.7,126.1|Tarlac,15.45,120.5|Tawi-Tawi,5.2,120.0|Zambales,15.3,120.1|Zamboanga del Norte,8.15,122.7|Zamboanga del Sur,7.8,123.3|Zamboanga Sibugay,7.65,122.75`
  .split('|').map(s => s.split(','));
const CITY = ['Manila', 'Quezon City', 'Makati', 'Taguig', 'Pasig', 'Caloocan', 'Pasay', 'Marikina', 'NCR'];
const NAMES = [...PH.map(p => [p[0], p[0]]), ...CITY.map(c => [c, 'Metro Manila'])];
// The match nearest the end of the address wins; a longer name beats a shorter one.
export function province(address = '') {
  let best = null;
  for (const [word, name] of NAMES) {
    let end = -1;
    for (const m of address.matchAll(new RegExp(`\\b${word}\\b`, 'gi'))) end = m.index + word.length;
    if (end >= 0 && (!best || end > best.end || (end === best.end && word.length > best.len))) best = { name, end, len: word.length };
  }
  return best?.name;
}

const K = Math.cos(12 * Math.PI / 180) * 40;
const TOP = ['#7000e8', '#0ea5e9', '#ec4899', '#14b8a6', '#f59e0b'];
export default function BuyerMap({ counts }) {
  const color = Object.fromEntries(counts.map(([n], i) => [n, TOP[i % 5]]));
  return (<div className="ph-map"><svg viewBox="-10 -5 420 680" role="img" aria-label="Map of the Philippines showing orders per province">
    {SHAPES.map(([name, d], i) => <path key={i} d={d} fill={color[name] || '#c4b5fd'} stroke="#4c1d95" strokeWidth=".6"><title>{name}</title></path>)}
    {counts.map(([name, n], i) => { const p = PH.find(x => x[0] === name), x = (p[2] - 116.8) * K, y = (21.2 - p[1]) * 40;
      return <g key={name}><circle cx={x} cy={y} r={9 + Math.sqrt(n)} fill="#fff" stroke={TOP[i % 5]} strokeWidth="3" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e1b4b">{n}</text><title>{name}: {n} order(s)</title></g>; })}
  </svg></div>);
}
