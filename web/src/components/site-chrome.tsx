import Link from "next/link";
import ThemeToggle from "./theme-toggle";

export const repoUrl = "https://github.com/meysamhadeli/awesome-dotnet-tips";
export const contributingUrl = `${repoUrl}/blob/main/CONTRIBUTING.md`;
export const licenseUrl = `${repoUrl}/blob/main/LICENSE.md`;

export type Crumb = { name: string; href?: string };

export function SiteHeader({ trail }: { trail?: Crumb[] }) {
  return <header className="wrap hd">
    <Link className="logo" href="/"><i>.N</i>Awesome .NET Tips</Link>
    <nav>
      {trail ? trail.map((crumb, index) => <span key={`${crumb.name}-${index}`}>{index > 0 && <em className="sep">/</em>}{crumb.href ? <Link href={crumb.href}>{crumb.name}</Link> : <b>{crumb.name}</b>}</span>) : <><a className="on" href="/#collections">Collections</a><a href="/#subcollections">Sub-collections</a></>}
    </nav>
    <span className="sp" />
    <ThemeToggle />
    <a className="btn" href={repoUrl} target="_blank" rel="noreferrer">GitHub</a>
    <a className="btn pri" href={contributingUrl} target="_blank" rel="noreferrer">Contribute</a>
  </header>;
}

export function SiteFooter() {
  return <footer className="wrap ft">
    <div><Link className="logo" href="/"><i>.N</i>Awesome .NET Tips</Link><p>Curated .NET learning resources, open source on GitHub.</p></div>
    <div><h5>Browse</h5><Link href="/#collections">Collections</Link><Link href="/#subcollections">Sub-collections</Link></div>
    <div><h5>Project</h5><a href={repoUrl} target="_blank" rel="noreferrer">GitHub</a><a href={contributingUrl} target="_blank" rel="noreferrer">Contributing</a><a href={licenseUrl} target="_blank" rel="noreferrer">License</a></div>
  </footer>;
}
