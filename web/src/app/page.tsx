"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { docsCatalog, type DocCollection, type DocFolder } from "../generated/docs-catalog";
import { CardGrid, Spotlight, initials, type CardItem } from "../components/cards";
import { SiteFooter, SiteHeader, contributingUrl } from "../components/site-chrome";
import { latestIn, resourcesIn, topicsIn } from "../lib/catalog-counts";

type Leaf = { name: string; href: string; types: string[] };
type Branch = { name: string; href: string; leaves: Leaf[] };
type Root = { name: string; href: string; branches: Branch[] };
type ResourceCount = { label: string; count: number; icon: string; tone: string };
type CollectionCard = { name: string; href: string; description: string; topics: string[]; topicCount: number; resourceCount: number; counts: string[]; resourceSections?: ResourceCount[]; subcollections: number; itemLabel: "TOPICS"; color: string; lastModified: string };
type SubcollectionCard = { name: string; collection: string; href: string; topics: number; resources: number; lastModified: string };
const collectionSlug = (name: string) => name.toLowerCase().replace(/#/g, "sharp").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const topicSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const repo = "https://github.com/meysamhadeli/awesome-dotnet-tips/blob/main/";
const doc = (path: string) => `${repo}${path}`;
const firstDocument = (node: DocFolder): string => node.files[0]?.path ?? (node.folders[0] ? firstDocument(node.folders[0]) : "docs");
const collectionTopics = (collection: DocCollection) => topicsIn(collection).map(file => file.name);

const resourceTypeLabels: Record<string, { label: string; icon: string; tone: string }> = {
  Articles: { label: "Articles", icon: "📕", tone: "pink" },
  Videos: { label: "Videos", icon: "📺", tone: "cyan" },
  Libraries: { label: "Libraries", icon: "📦", tone: "brown" },
  Samples: { label: "Samples", icon: "🚀", tone: "green" },
  Resources: { label: "Resources", icon: "📘", tone: "blue" },
  Books: { label: "Books", icon: "📚", tone: "yellow" },
};

const contents: Root[] = [
  { name: "C#", href: doc("docs/dotnet/csharp/csharp.md"), branches: [
    { name: "Versions", href: doc("docs/dotnet/csharp/versions/7.md"), leaves: ["C# 7", "C# 8", "C# 9", "C# 10", "C# 11", "C# 12"].map(name => ({ name, href: doc("docs/dotnet/csharp/csharp.md"), types: ["Article", "Guide"] })) },
    { name: "Async", href: doc("docs/dotnet/csharp/async/async.md"), leaves: ["Async and Await", "Async Best Practice", "Cancellation", "Channels", "Concurrency vs Parallelism", "Thread Safety", "ValueTask"].map(name => ({ name, href: doc("docs/dotnet/csharp/async/async.md"), types: ["Article", "Video"] })) },
    { name: "Language Features", href: doc("docs/dotnet/csharp/generic.md"), leaves: ["Generics", "LINQ", "Records", "Reflection", "Span", "Types"].map(name => ({ name, href: doc("docs/dotnet/csharp/generic.md"), types: ["Guide", "Sample"] })) },
  ] },
  { name: ".NET", href: doc("docs/dotnet/core/dotnet-core.md"), branches: [
    { name: "ASP.NET Core", href: doc("docs/dotnet/api/web-api.md"), leaves: ["Minimal API", "Web API", "Middleware", "REST", "gRPC"].map(name => ({ name, href: doc("docs/dotnet/api/web-api.md"), types: ["Article", "Sample"] })) },
    { name: "Entity Framework Core", href: doc("docs/dotnet/ef-core/ef-core.md"), leaves: ["Migrations", "Performance", "Transactions", "Optimistic Concurrency"].map(name => ({ name, href: doc("docs/dotnet/ef-core/ef-core.md"), types: ["Guide", "Article"] })) },
    { name: "Application Foundations", href: doc("docs/dotnet/core/best-practice.md"), leaves: ["Dependency Injection", "Configuration", "Logging", "Validation", "Caching"].map(name => ({ name, href: doc("docs/dotnet/core/best-practice.md"), types: ["Article", "Resource"] })) },
  ] },
  { name: "Architecture", href: doc("docs/software-architecture/architectural-styles/architectural-styles.md"), branches: [
    { name: "Architectural Styles", href: doc("docs/software-architecture/architectural-styles/architectural-styles.md"), leaves: ["Clean Architecture", "Hexagonal Architecture", "Onion Architecture", "Vertical Slice Architecture"].map(name => ({ name, href: doc("docs/software-architecture/architectural-styles/architectural-styles.md"), types: ["Guide", "Article"] })) },
    { name: "Domain-Driven Design", href: doc("docs/software-architecture/domain-driven-design/domain-driven-design.md"), leaves: ["Bounded Context", "Domain Events", "Value Objects", "Tactical Design"].map(name => ({ name, href: doc("docs/software-architecture/domain-driven-design/domain-driven-design.md"), types: ["Guide", "Video"] })) },
    { name: "Design Patterns", href: doc("docs/software-architecture/design-patterns/design-patterns.md"), leaves: ["Adapter", "Builder", "Decorator", "Mediator", "Repository", "Strategy"].map(name => ({ name, href: doc("docs/software-architecture/design-patterns/design-patterns.md"), types: ["Article", "Sample"] })) },
  ] },
  { name: "Cloud Native", href: doc("docs/cloud-native/azure/azure.md"), branches: [
    { name: "Containers", href: doc("docs/cloud-native/docker/docker.md"), leaves: ["Docker", "Docker Compose"].map(name => ({ name, href: doc("docs/cloud-native/docker/docker.md"), types: ["Guide", "Sample"] })) },
    { name: "Kubernetes", href: doc("docs/cloud-native/kubernetes/kubernetes.md"), leaves: ["Helm", "Ingress Controller", "K3s", "Minikube", "TLS", "ConfigMaps"].map(name => ({ name, href: doc("docs/cloud-native/kubernetes/kubernetes.md"), types: ["Article", "Resource"] })) },
    { name: "CI/CD", href: doc("docs/cloud-native/ci-cd/ci-cd.md"), leaves: ["Azure DevOps", "GitHub Actions", "Jenkins"].map(name => ({ name, href: doc("docs/cloud-native/ci-cd/ci-cd.md"), types: ["Guide", "Sample"] })) },
    { name: "Messaging", href: doc("docs/cloud-native/messaging/messaging.md"), leaves: ["Kafka", "NATS", "RabbitMQ", "ZeroMQ"].map(name => ({ name, href: doc("docs/cloud-native/messaging/messaging.md"), types: ["Library", "Article"] })) },
    { name: "Microservices", href: doc("docs/cloud-native/microservices/microservices.md"), leaves: ["BFF", "Communication", "Composite UI", "Outbox Pattern", "Saga", "Distributed Lock", "CDN"].map(name => ({ name, href: doc("docs/cloud-native/microservices/microservices.md"), types: ["Guide", "Article"] })) },
    { name: "Operations", href: doc("docs/cloud-native/observability/observability.md"), leaves: ["Observability", "Resiliency", "Scalability", "Reverse Proxy", "Service Discovery", "Service Mesh"].map(name => ({ name, href: doc("docs/cloud-native/observability/observability.md"), types: ["Guide", "Resource"] })) },
  ] },
  { name: "Data", href: doc("docs/data/relational-database/relational-database.md"), branches: [
    { name: "Relational Database", href: doc("docs/data/relational-database/relational-database.md"), leaves: ["SQL Server", "PostgreSQL", "Replication"].map(name => ({ name, href: doc("docs/data/relational-database/relational-database.md"), types: ["Library", "Article"] })) },
    { name: "NoSQL", href: doc("docs/data/nosql/nosql.md"), leaves: ["MongoDB", "Cosmos DB", "Cassandra", "DynamoDB"].map(name => ({ name, href: doc("docs/data/nosql/nosql.md"), types: ["Library", "Article"] })) },
  ] },
  { name: "AI", href: doc("docs/ai/ai.md"), branches: [
    { name: "Foundations", href: doc("docs/ai/models.md"), leaves: ["Models", "Context", "Memory", "Embedding and Vector", "RAG"].map(name => ({ name, href: doc("docs/ai/models.md"), types: ["Guide", "Article"] })) },
    { name: "Agents", href: doc("docs/ai/agent.md"), leaves: ["Agents", "Coding Agents", "Agent Frameworks", "Skills and Subagents"].map(name => ({ name, href: doc("docs/ai/agent.md"), types: ["Guide", "Article"] })) },
    { name: "Local Models", href: doc("docs/ai/ollama.md"), leaves: ["Ollama", "Llama.cpp", "vLLM"].map(name => ({ name, href: doc("docs/ai/ollama.md"), types: ["Library", "Guide"] })) },
    { name: "Engineering and Integrations", href: doc("docs/ai/ai-design.md"), leaves: ["Prompt Engineering", "Evaluation", "MCP", "Semantic Kernel", "LangChain"].map(name => ({ name, href: doc("docs/ai/ai-design.md"), types: ["Guide", "Article"] })) },
  ] },
];

const collectionDetails: Record<string, { description: string; color: string }> = {
  ai: { description: "AI concepts, engineering practices, tools, agents, and developer resources.", color: "pink" },
  "cloud-native": { description: "Practical resources for containers, Kubernetes, cloud platforms, messaging, microservices, and operations.", color: "mint" },
  data: { description: "Relational and non-relational data stores, modeling, scaling, and operations.", color: "yellow" },
  dotnet: { description: "C#, .NET, APIs, testing, and application development resources.", color: "lavender" },
  "software-architecture": { description: "Architecture styles, design, domain modeling, patterns, and system design.", color: "blue" },
};
const collectionCards: CollectionCard[] = docsCatalog.map(collection => {
  const topics = collectionTopics(collection);
  const details = collectionDetails[collection.slug] ?? { description: `Curated ${collection.name} documentation and learning resources.`, color: "blue" };
  const resourceSections = Object.entries(collection.resourceCounts).filter(([, count]) => count > 0).map(([label, count]) => ({ ...resourceTypeLabels[label], count }));
  return { name: collection.name, href: doc(firstDocument(collection)), description: details.description, topics, topicCount: topicsIn(collection).length, resourceCount: resourcesIn(collection), counts: [], resourceSections, subcollections: collection.folders.length, itemLabel: "TOPICS", color: details.color, lastModified: latestIn(collection) };
});
const subcollectionCards: SubcollectionCard[] = docsCatalog.flatMap(collection => collection.folders.map(folder => ({
  name: folder.name,
  collection: collection.name,
  href: `/topics/${topicSlug(folder.name)}`,
  topics: topicsIn(folder).length,
  resources: resourcesIn(folder),
  lastModified: latestIn(folder),
})));

const sortTabs = [
  { key: "recent", label: "Last Updated" },
  { key: "az", label: "A-Z" },
] as const;

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState("All");
  const [tab, setTab] = useState<(typeof sortTabs)[number]["key"]>("recent");
  const normalizedQuery = query.trim().toLowerCase();
  const matchesFilter = (name: string, collection: string) => (activeGroup === "All" || collection === activeGroup) && `${name} ${collection}`.toLowerCase().includes(normalizedQuery);
  const visibleCollections = useMemo(() => {
    const filtered = collectionCards.filter(collection => (activeGroup === "All" || collection.name === activeGroup) && `${collection.name} ${collection.description} ${collection.topics.join(" ")}`.toLowerCase().includes(normalizedQuery));
    return [...filtered].sort((left, right) => {
      if (tab === "az") return left.name.localeCompare(right.name);
      return right.lastModified.localeCompare(left.lastModified) || left.name.localeCompare(right.name);
    });
  }, [activeGroup, normalizedQuery, tab]);
  const visibleSubcollections = subcollectionCards
    .filter(subcollection => matchesFilter(subcollection.name, subcollection.collection))
    .sort((left, right) => right.lastModified.localeCompare(left.lastModified) || left.name.localeCompare(right.name));
  const groups = ["All", ...collectionCards.map(collection => collection.name)];
  const topicCount = collectionCards.reduce((total, collection) => total + collection.topicCount, 0);
  const collectionItems: CardItem[] = visibleCollections.map(collection => ({
    title: collection.name,
    href: `/collections/${collectionSlug(collection.name)}`,
    description: collection.description,
    badge: `${collection.subcollections} sub-collections`,
    meta: [`${collection.topicCount} topics`, `${collection.resourceCount} resources`],
    mark: initials(collection.name),
    updated: collection.lastModified,
  }));
  const subcollectionItems: CardItem[] = visibleSubcollections.map(subcollection => ({
    title: subcollection.name,
    href: subcollection.href,
    description: `${subcollection.topics} topics`,
    badge: subcollection.collection,
    meta: [`${subcollection.resources} resources`],
    mark: initials(subcollection.name),
    updated: subcollection.lastModified,
  }));
  const latestCollection = collectionItems.reduce<CardItem | undefined>((best, item) => !best || (item.updated ?? "") > (best.updated ?? "") ? item : best, undefined);
  const otherCollectionItems = collectionItems.filter(item => item !== latestCollection);

  return <>
    <SiteHeader />
    <main className="wrap">
      <section className="hero">
        <h1>Build better <span className="grad">with .NET</span></h1>
        <p className="sub">Browse {topicCount} topics across {collectionCards.length} collections and {subcollectionCards.length} sub-collections in .NET, architecture, cloud native, data and AI.</p>
        <label className="search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search collections and sub-collections" aria-label="Search collections and sub-collections" /></label>
        <div className="cur"><span className="lab">Jump to</span>{collectionCards.map(collection => <Link className="chip" href={`/collections/${collectionSlug(collection.name)}`} key={collection.name}>{collection.name}</Link>)}<a className="chip req" href={contributingUrl} target="_blank" rel="noreferrer">Request a Resource</a></div>
      </section>

      <div className="tabs" role="tablist" aria-label="Sort collections">
        {sortTabs.map(item => <button type="button" role="tab" aria-selected={tab === item.key} className={tab === item.key ? "on" : ""} key={item.key} onClick={() => setTab(item.key)}>{item.label}</button>)}
      </div>

      <section className="sec" id="collections">
        <div className="sh"><h2>Browse by Category</h2><span className="muted">{visibleCollections.length} shown</span></div>
        <div className="pills">
          {groups.map(group => <button type="button" key={group} className={activeGroup === group ? "on" : ""} onClick={() => setActiveGroup(group)}><b>{group}</b><small>{group === "All" ? `${collectionCards.length} collections` : `${collectionCards.find(collection => collection.name === group)?.topicCount ?? 0} topics`}</small></button>)}
        </div>
        {latestCollection && <Spotlight items={[latestCollection, ...otherCollectionItems.slice(0, 4)]} />}
        {otherCollectionItems.length > 4 && <div className="more"><CardGrid items={otherCollectionItems.slice(4)} /></div>}
        {collectionItems.length === 0 && <p className="empty">No collections match “{query}”. Try a broader topic or clear the search.</p>}
      </section>

      <section className="sec" id="subcollections">
        <div className="sh"><h2>Sub-collections</h2><span className="muted">{visibleSubcollections.length} shown</span></div>
        {subcollectionItems.length > 0 ? <CardGrid items={subcollectionItems} /> : <p className="empty">No sub-collections match “{query}”.</p>}
      </section>

      <section className="cta">
        <h3>Not sure where a resource belongs?</h3>
        <p>Suggest a resource through a pull request and it can land in the next update.</p>
        <a className="btn pri" href={contributingUrl} target="_blank" rel="noreferrer">Contribute a resource</a>
      </section>
    </main>
    <SiteFooter />
  </>;
}

