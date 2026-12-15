import Link from "next/link";

export type CardItem = { title: string; href: string; description: string; badge: string; meta: string[]; mark: string; updated?: string };

export const shortDate = (iso: string) => iso.slice(0, 10);

export const initials = (name: string) => {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
  return (words.length > 1 ? words.map(word => word[0]).join("") : words[0].slice(0, 2)).slice(0, 2).toUpperCase();
};

function CardBody({ item }: { item: CardItem }) {
  return <>
    <div className="ct"><i className="ic">{item.mark}</i><div className="nm"><b>{item.title}</b><span>{item.badge}</span></div></div>
    <p>{item.description}</p>
    <div className="cf">{item.meta.map((text, index) => <span className={index === 0 ? "cat" : undefined} key={text}>{text}</span>)}{item.updated && <span className="upd">Updated {shortDate(item.updated)}</span>}</div>
  </>;
}

export function Spotlight({ items }: { items: CardItem[] }) {
  if (items.length === 0) return null;
  const [lead, ...rest] = items;
  return <div className="spot">
    <Link className="card big" href={lead.href}><CardBody item={lead} /></Link>
    {rest.map((item, index) => <Link className="card" href={item.href} key={`${item.href}-${index}`}><CardBody item={item} /></Link>)}
  </div>;
}

export function CardGrid({ items }: { items: CardItem[] }) {
  return <div className="grid">{items.map((item, index) => <Link className="card" href={item.href} key={`${item.href}-${index}`}><CardBody item={item} /></Link>)}</div>;
}
