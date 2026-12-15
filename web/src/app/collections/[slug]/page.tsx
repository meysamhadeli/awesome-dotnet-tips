import Link from "next/link";
import { docsCatalog, type DocCollection, type DocFolder } from "../../../generated/docs-catalog";
import { CardGrid, Spotlight, initials, type CardItem } from "../../../components/cards";
import { SiteFooter, SiteHeader } from "../../../components/site-chrome";
import { latestIn, resourcesIn, topicsIn } from "../../../lib/catalog-counts";

const topicSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const repositoryUrl = "https://github.com/meysamhadeli/awesome-dotnet-tips/blob/main/";
const folderSlug = (folder: DocFolder) => topicSlug(folder.name);

const types = [
  { label: "Articles", icon: "📕", tone: "pink" },
  { label: "Libraries", icon: "📦", tone: "brown" },
  { label: "Videos", icon: "📺", tone: "cyan" },
  { label: "Samples", icon: "🚀", tone: "green" },
  { label: "Resources", icon: "📘", tone: "blue" },
  { label: "Books", icon: "📚", tone: "yellow" },
];

type FilesystemTopic = { name: string; description: string; resources: number; href: string; lastModified: string };
type Subcollection = { name: string; href: string; topics: number; lastModified: string };
type FilesystemCollection = { name: string; description: string; topics: FilesystemTopic[]; subcollections: Subcollection[]; topicCount: number; resourceCount: number };

const collectionTopics = (collection: DocCollection): FilesystemTopic[] => collection.files
  .filter(file => !file.name.toLowerCase().startsWith(collection.slug))
  .map(file => ({ name: file.name, href: `/topics/${topicSlug(file.name)}`, description: `Explore resources and practical guidance for ${file.name}.`, resources: file.resourceCount, lastModified: file.lastModified }));
const collectionSubcollections = (collection: DocCollection): Subcollection[] => collection.folders.map(folder => ({ name: folder.name, href: `/topics/${folderSlug(folder)}`, topics: topicsIn(folder).length, lastModified: latestIn(folder) }));
const filesystemCollections: Record<string, FilesystemCollection> = Object.fromEntries(docsCatalog.map(collection => [collection.slug, {
  name: collection.name,
  description: `Curated ${collection.name} documentation and learning resources.`,
  topics: collectionTopics(collection),
  subcollections: collectionSubcollections(collection),
  topicCount: topicsIn(collection).length,
  resourceCount: resourcesIn(collection),
}])) as Record<string, FilesystemCollection>;

export function generateStaticParams() { return Object.keys(filesystemCollections).map(slug => ({ slug })); }

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = filesystemCollections[slug] ?? filesystemCollections["cloud-native"];
  const byLastUpdated = <T extends { name: string; lastModified: string }>(left: T, right: T) => Date.parse(right.lastModified) - Date.parse(left.lastModified) || left.name.localeCompare(right.name);
  const subcollections = [...collection.subcollections].sort(byLastUpdated);
  const topics = [...collection.topics].sort(byLastUpdated);
  const subcollectionItems: CardItem[] = subcollections.map(subcollection => ({
    title: subcollection.name,
    href: subcollection.href,
    description: `Browse ${subcollection.topics} topics in ${subcollection.name}.`,
    badge: "SUB-COLLECTION",
    meta: [`${subcollection.topics} topics`],
    mark: initials(subcollection.name),
  }));
  const topicItems: CardItem[] = topics.map(topic => ({
    title: topic.name,
    href: topic.href,
    description: topic.description,
    badge: collection.name,
    meta: [`${topic.resources} resources`],
    mark: initials(topic.name),
  }));
  const otherCollections = Object.entries(filesystemCollections).filter(([key]) => key !== slug);
  return <>
    <SiteHeader trail={[{ name: "Collections", href: "/#collections" }, { name: collection.name }]} />
    <main className="wrap">
      <section className="dh">
        <i className="ic">{initials(collection.name)}</i>
        <div>
          <span className="kicker">COLLECTION</span>
          <h1>{collection.name}</h1>
          <p>{collection.description}</p>
        </div>
      </section>
      <nav className="dtabs" aria-label="Collection summary">
        <a href="#subcollections">Sub-collections <em>{collection.subcollections.length}</em></a>
        <a href="#topics">Topics <em>{collection.topics.length}</em></a>
        <a href="#resources">Resources <em>{collection.resourceCount}</em></a>
      </nav>
      {subcollectionItems.length > 0 && <section className="sec" id="subcollections">
        <div className="sh"><h2>Sub-collections</h2><span className="muted">{subcollectionItems.length} SUB-COLLECTIONS</span></div>
        <Spotlight items={subcollectionItems.slice(0, 5)} />
        {subcollectionItems.length > 5 && <div className="more"><CardGrid items={subcollectionItems.slice(5)} /></div>}
      </section>}
      {topicItems.length > 0 && <section className="sec" id="topics">
        <div className="sh"><h2>Topics</h2><span className="muted">{topicItems.length} TOPICS</span></div>
        <Spotlight items={topicItems.slice(0, 5)} />
        {topicItems.length > 5 && <div className="more"><CardGrid items={topicItems.slice(5)} /></div>}
      </section>}
      {collection.topics.length === 0 && collection.subcollections.length === 0 && <p className="empty">No topics in this collection yet.</p>}
      {otherCollections.length > 0 && <section className="sec" id="resources">
        <div className="sh"><h2>Other collections</h2><span className="muted">{otherCollections.length} COLLECTIONS</span></div>
        <div className="pills">{otherCollections.map(([key, other]) => <Link href={`/collections/${key}`} key={key}><b>{other.name}</b><small>{other.topicCount} topics</small></Link>)}</div>
      </section>}
      <section className="cta">
        <h3>Missing a resource?</h3>
        <p>Suggest a resource through a pull request and it can land in the next update.</p>
        <a className="btn pri" href="https://github.com/meysamhadeli/awesome-dotnet-tips/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Contribute a resource</a>
      </section>
    </main>
    <SiteFooter />
  </>;
}
