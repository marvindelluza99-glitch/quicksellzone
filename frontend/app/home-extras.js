'use client';
import Link from 'next/link';
import { Search, ShoppingBag, Wallet, Send, PackageCheck, Zap, ShieldCheck, Headset } from 'lucide-react';
import { useLive } from '../lib/live';
import GameArt from './game-art';
import './home-extras.css';

const ADS = [['Robux', 'Top up with Robux', 'Game Pass packs with the price shown up front.'], ['Limited', 'Stand out with limiteds', 'Browse the limited items in stock.'], ['Garden', 'Grow your garden', 'Seeds, plants, pets and gear.']];
const STEPS = [[Search, 'Browse', 'Pick a game and check price, stock and sending time.'], [ShoppingBag, 'Add to order', 'Choose quantities. Your total adds up as you go.'], [Wallet, 'Pay', 'Send the exact total and enter the reference number.'], [Send, 'We send', 'We verify the payment, then deliver your item.'], [PackageCheck, 'Confirm', 'Confirm you received it, then leave a review.']];
const ABOUT = [[Zap, 'Built for speed', 'Each listing shows how soon it will be sent.'], [ShieldCheck, 'Clear and safe', 'Every order has a status you can follow. No password needed.'], [Headset, 'Real support', 'Questions? Email quicksellzonesupport@gmail.com.']];
const Flex = ({ list, numbered }) => <div className="hx-flex">{list.map(([Icon, t, d], i) => <div key={t}><i><Icon size={26} /></i><b>{numbered ? `${i + 1}. ` : ''}{t}</b><p>{d}</p></div>)}</div>;

export default function HomeExtras() {
  const [shop] = useLive('shop', 60000);
  const { categories = [], products = [], reviews = [], average, total } = shop || {};
  return (<div className="hx">
    <div className="hx-ads">{ADS.map(([game, t, d]) => <Link href="/store" key={t}><div><GameArt game={game} size={90} /></div><span><small>Featured</small><b>{t}</b>{d}<em>Shop now →</em></span></Link>)}</div>
    {shop && <>
      <div className="hx-stats">{[[products.length, 'items listed'], [categories.length, 'games'], [total ? `${average}/5` : 'New', total ? `from ${total} reviews` : 'no reviews yet']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
      <h2>Browse by game</h2>
      <div className="hx-flex">{categories.map(c => { const l = products.filter(p => p.category_id === c.id); return <Link href="/store" key={c.id}><i><GameArt game={c.name} size={28} /></i><b>{c.name}</b><p>{l.length} items{l.length ? `, from ₱${Math.min(...l.map(p => Number(p.price))).toLocaleString()}` : ''}</p></Link>; })}</div>
    </>}
    <h2>From cart to delivery</h2><Flex list={STEPS} numbered />
    <h2>More about QuickSellZone</h2>
    <p className="hx-lead">We are a Roblox marketplace for Robux, items and limiteds. Our team posts the listings, checks each payment and sends the items.</p>
    <Flex list={ABOUT} />
    {reviews.length > 0 && <><h2>What buyers say</h2><div className="hx-flex">{reviews.slice(0, 4).map(r => <div key={r.id}><b>{'★'.repeat(r.rating)}</b><p>{r.comment || 'No comment'}</p><p>{r.name}</p></div>)}</div></>}
  </div>);
}
