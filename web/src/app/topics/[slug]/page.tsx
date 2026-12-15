import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { docsCatalog, type DocFile, type DocFolder } from "../../../generated/docs-catalog";
import { CardGrid, Spotlight, initials, shortDate, type CardItem } from "../../../components/cards";
import { SiteFooter, SiteHeader } from "../../../components/site-chrome";
import { latestIn, resourcesIn, topicsIn } from "../../../lib/catalog-counts";

type Resource = { title: string; href: string; description?: string };
type Section = { label: string; icon: string; tone: string; resources: Resource[]; href?: string };

const repositoryUrl = "https://github.com/meysamhadeli/awesome-dotnet-tips/blob/main/";
const topicFolders = (folder: DocFolder): DocFolder[] => [folder, ...folder.folders.flatMap(topicFolders)];
const allTopicFolders = docsCatalog.flatMap(collection => collection.folders.flatMap(topicFolders));
const allTopicFiles = docsCatalog.flatMap(collection => [
  ...collection.files,
  ...collection.folders.flatMap(folder => topicFolders(folder).flatMap(topic => topic.files)),
]);
const folderSlug = (folder: DocFolder) => folder.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const fileSlug = (file: DocFile) => {
  const base = file.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const collides = allTopicFolders.some(folder => folderSlug(folder) === base) || allTopicFiles.filter(candidate => candidate.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === base).length > 1;
  if (!collides) return base;
  const pathParts = file.path.split("/").slice(1, -1).slice(-2);
  return [...pathParts, base].join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-");
};
const folderTrail = (folders: DocFolder[], target: DocFolder, trail: DocFolder[] = []): DocFolder[] | null => {
  for (const folder of folders) {
    if (folder === target) return [...trail, folder];
    const nested = folderTrail(folder.folders, target, [...trail, folder]);
    if (nested) return nested;
  }
  return null;
};
const fileTrail = (folders: DocFolder[], target: DocFile, trail: DocFolder[] = []): DocFolder[] | null => {
  for (const folder of folders) {
    if (folder.files.includes(target)) return [...trail, folder];
    const nested = fileTrail(folder.folders, target, [...trail, folder]);
    if (nested) return nested;
  }
  return null;
};
const sectionStyle = (label: string) => {
  const normalized = label.toLowerCase();
  if (normalized.includes("library") || normalized.includes("tool")) return { icon: "📦", tone: "brown" };
  if (normalized.includes("sample") || normalized.includes("example")) return { icon: "🚀", tone: "green" };
  if (normalized.includes("video")) return { icon: "📺", tone: "cyan" };
  if (normalized.includes("book")) return { icon: "📚", tone: "yellow" };
  if (normalized.includes("resource")) return { icon: "📘", tone: "blue" };
  return { icon: "📕", tone: "pink" };
};
const markdownSections = (file: DocFile): Section[] => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "..", file.path), "utf8");
  const sections: Section[] = [];
  let current: Section = { label: "Resources", ...sectionStyle("Resources"), resources: [] };
  for (const line of source.split(/\r?\n/)) {
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      if (current.resources.length > 0) sections.push(current);
      const rawLabel = heading[2].replace(/[#*_`]/g, "").replace(/^(?:📕|📦|📺|🚀|📘|📚|📝|📹)\s*/u, "").trim();
      const label = /^videoes$/i.test(rawLabel) ? "Videos" : rawLabel;
      current = { label, ...sectionStyle(label), resources: [] };
      continue;
    }
    const link = /^\s*[-*]\s+\[([^\]]+)\]\((https?:\/\/[^)]+)\)(?:\s+-\s+(.*))?$/.exec(line);
    if (link) current.resources.push({ title: link[1], href: link[2], description: link[3] });
  }
  if (current.resources.length > 0) sections.push(current);
  return sections.length > 0 ? sections : [{ label: "Resources", ...sectionStyle("Resources"), resources: [{ title: file.name, href: `${repositoryUrl}${file.path}` }] }];
};
const generatedSections = (folder: DocFolder): Section[] => [
  ...(folder.files.length > 0 ? [{
    label: folder.name,
    icon: "📕",
    tone: "pink",
    resources: folder.files.map(file => ({ title: file.name, href: `${repositoryUrl}${file.path}` })),
  }] : []),
  ...folder.folders.map(child => ({
    label: child.name,
    icon: "📁",
    tone: "blue",
    href: `/topics/${folderSlug(child)}`,
    resources: child.files.map(file => ({ title: file.name, href: `${repositoryUrl}${file.path}` })),
  })),
];
const generatedTopicFiles = (folder: DocFolder) => folder.files.map(file => {
  const resourceSections = markdownSections(file);
  return {
    name: file.name,
    href: `/topics/${fileSlug(file)}`,
    description: `Explore resources and practical guidance for ${file.name}.`,
    resources: resourceSections.reduce((total, section) => total + section.resources.length, 0),
    resourceSections,
    lastModified: file.lastModified,
  };
});

const kubernetesSections: Section[] = [
  { label: "Resources", icon: "📘", tone: "blue", resources: [
    { title: "kubernetes/kubernetes", href: "https://github.com/kubernetes/kubernetes", description: "Production-Grade Container Scheduling and Management" },
    { title: "fhsinchy/kubernetes-handbook-projects", href: "https://github.com/fhsinchy/kubernetes-handbook-projects", description: "Project codes used in The Kubernetes Handbook" },
    { title: "ramitsurana/awesome-kubernetes", href: "https://github.com/ramitsurana/awesome-kubernetes", description: "A curated list for awesome Kubernetes sources" },
    { title: "tomhuang12/awesome-k8s-resources", href: "https://github.com/tomhuang12/awesome-k8s-resources", description: "A curated list of awesome Kubernetes tools and resources." },
    { title: "kelseyhightower/kubernetes-the-hard-way", href: "https://github.com/kelseyhightower/kubernetes-the-hard-way", description: "Bootstrap Kubernetes the hard way on Google Cloud Platform." },
  ] },
  { label: "Articles", icon: "📕", tone: "pink", resources: [
    { title: "Kubernetes By Example", href: "https://kubernetesbyexample.com/" },
    { title: "Kubernetes & Traefik 101 — When Simplicity Matters", href: "https://medium.com/@geraldcroes/kubernetes-traefik-101-when-simplicity-matters-957eeede2cf8" },
    { title: "Kubernetes on bare-metal in 10 minutes", href: "https://blog.alexellis.io/kubernetes-in-10-minutes/" },
    { title: "A Guide to the Kubernetes Networking Model", href: "https://sookocheff.com/post/kubernetes/understanding-kubernetes-networking-model/" },
    { title: "Building Stateful Services with Kubernetes", href: "https://sookocheff.com/post/kubernetes/building-stateful-services/" },
    { title: "Kubernetes: Host Multi-Container ASP.NET Core app to Multiple Pods", href: "https://www.yogihosting.com/aspnet-core-kubernetes-multi-pods/" },
    { title: "Managing ASP.NET Core app hosted on Kubernetes", href: "https://www.yogihosting.com/aspnet-core-kubernetes-manage/" },
    { title: "Deploy ASP.NET Core App on Kubernetes", href: "https://www.yogihosting.com/deploy-aspnet-core-app-kubernetes/" },
    { title: "How to use Kubernetes Ingress on an ASP.NET Core app", href: "https://www.yogihosting.com/kubernetes-ingress-aspnet-core/" },
    { title: "Kubernetes: Host Multi-Container ASP.NET Core app to Single Pod", href: "https://www.yogihosting.com/aspnet-core-kubernetes-multi-container-single-pod/" },
  ] },
  { label: "Videos", icon: "📺", tone: "cyan", resources: [
    { title: "Kubernetes Tutorial for Beginners [FULL COURSE in 4 Hours]", href: "https://www.youtube.com/watch?v=X48VuDVv0do" },
    { title: "Kubernetes Daemonsets explained | Tutorial | Kubernetes Guide", href: "https://www.youtube.com/watch?v=RGSeeN-o-kQ" },
    { title: "Kubernetes Essentials Playlist - IBM Cloud", href: "https://www.youtube.com/playlist?list=PLOspHqNVtKABAVX4azqPIu6UfsPzSu2YN" },
    { title: "Kubernetes 101 Playlist - Jeff Geerling", href: "https://www.youtube.com/playlist?list=PL2_OBreMn7FoYmfx27iSwocotjiikS5BD" },
    { title: "Kubernetes Crash Course for Absolute Beginners", href: "https://www.youtube.com/watch?v=s_o8dwzRlu4" },
    { title: "How to deploy .NET apps to Kubernetes", href: "https://www.youtube.com/watch?v=cNlxPKy_NPA" },
    { title: "Kubernetes Crash Course for Absolute Beginners [NEW]", href: "https://www.youtube.com/watch?v=s_o8dwzRlu4&list=WL&index=2" },
  ] },
  { label: "Libraries", icon: "📦", tone: "brown", resources: [
    { title: "kubernetes/autoscaler", href: "https://github.com/kubernetes/autoscaler", description: "Autoscaling components for Kubernetes" },
    { title: "kubernetes-sigs/kubebuilder", href: "https://github.com/kubernetes-sigs/kubebuilder", description: "SDK for building Kubernetes APIs using CRDs" },
    { title: "buehler/dotnet-operator-sdk", href: "https://github.com/buehler/dotnet-operator-sdk", description: "KubeOps is a Kubernetes operator SDK in .NET." },
    { title: "derailed/k9s", href: "https://github.com/derailed/k9s", description: "Kubernetes CLI to manage your clusters in style" },
  ] },
  { label: "Samples", icon: "🚀", tone: "green", resources: [
    { title: "arashkaffamanesh/practical-kubernetes-problems", href: "https://github.com/arashkaffamanesh/practical-kubernetes-problems", description: "Practical Kubernetes training problems" },
    { title: "ContainerSolutions/kubernetes-examples", href: "https://github.com/ContainerSolutions/kubernetes-examples", description: "Minimal self-contained examples of Kubernetes features and patterns in YAML" },
    { title: "ContainerSolutions/k8s-deployment-strategies", href: "https://github.com/ContainerSolutions/k8s-deployment-strategies", description: "Kubernetes deployment strategies explained" },
  ] },
  { label: "Books", icon: "📚", tone: "yellow", resources: [
    { title: "Kubernetes Patterns: Reusable Elements for Designing Cloud-Native Applications", href: "https://www.amazon.com/Kubernetes-Patterns-Designing-Cloud-Native-Applications/dp/1492050288" },
    { title: "Kubernetes Best Practices: Blueprints for Building Successful Applications on Kubernetes", href: "https://www.amazon.com/Kubernetes-Best-Practices-Blueprints-Applications/dp/1492056472/" },
  ] },
];

export function generateStaticParams() { return [...new Set([...allTopicFolders.map(folderSlug), ...allTopicFiles.map(fileSlug)])].map(slug => ({ slug })); }

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const isKubernetes = slug === "kubernetes";
  const generatedFolder = allTopicFolders.find(folder => folder.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug);
  const generatedFile = allTopicFiles.find(file => fileSlug(file) === slug);
  const topicCollection = docsCatalog.find(collection => generatedFolder ? folderTrail(collection.folders, generatedFolder) : generatedFile ? collection.files.includes(generatedFile) || fileTrail(collection.folders, generatedFile) : false);
  const parentFolders = topicCollection && generatedFolder ? folderTrail(topicCollection.folders, generatedFolder) ?? [] : topicCollection && generatedFile ? fileTrail(topicCollection.folders, generatedFile) ?? [] : [];
  const breadcrumb = topicCollection ? [{ name: topicCollection.name, href: `/collections/${topicCollection.slug}` }, ...parentFolders.map(folder => ({ name: folder.name, href: `/topics/${folderSlug(folder)}` }))] : [];
  const sections = isKubernetes ? kubernetesSections : generatedFolder ? generatedSections(generatedFolder) : generatedFile ? markdownSections(generatedFile) : [];
  const topicName = isKubernetes ? "Kubernetes" : generatedFolder?.name ?? generatedFile?.name ?? slug;
  const total = sections.reduce((sum, section) => sum + section.resources.length, 0);
  const sectionId = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const resourceSectionsToShow = sections.filter(section => section.resources.length > 0 && !section.href);
  const subcollectionItems: CardItem[] = generatedFolder ? [...generatedFolder.folders].sort((left, right) => latestIn(right).localeCompare(latestIn(left)) || left.name.localeCompare(right.name)).map(child => ({
    title: child.name,
    href: `/topics/${folderSlug(child)}`,
    description: `Browse ${topicsIn(child).length} topics in ${child.name}.`,
    badge: "SUB-COLLECTION",
    meta: [`${topicsIn(child).length} topics`, `${resourcesIn(child)} resources`],
    mark: initials(child.name),
    updated: latestIn(child),
  })) : [];
  const topicItems: CardItem[] = generatedFolder ? generatedTopicFiles(generatedFolder).sort((left, right) => right.lastModified.localeCompare(left.lastModified) || left.name.localeCompare(right.name)).map(topic => ({
    title: topic.name,
    href: topic.href,
    description: topic.description,
    badge: topicName,
    meta: [`${topic.resources} resources`],
    mark: initials(topic.name),
    updated: topic.lastModified,
  })) : [];
  return <>
    <SiteHeader trail={[...breadcrumb, { name: topicName }]} />
    <main className="wrap">
      <section className="dh">
        <i className="ic">{initials(topicName)}</i>
        <div>
          <span className="kicker">TOPIC</span>
          <h1>{topicName}</h1>
          <p>Explore curated resources about {topicName}.</p>
        </div>
      </section>
      <nav className="dtabs" aria-label="Topic summary">
        <a href="#overview">Overview <em>{total}</em></a>
        {generatedFolder ? <>
          {subcollectionItems.length > 0 && <a href="#subcollections">Sub-collections <em>{subcollectionItems.length}</em></a>}
          {topicItems.length > 0 && <a href="#topics">Topics <em>{topicItems.length}</em></a>}
        </> : resourceSectionsToShow.map(section => <a href={`#${sectionId(section.label)}`} key={section.label}>{section.label} <em>{section.resources.length}</em></a>)}
      </nav>
      {generatedFolder ? <>
        {subcollectionItems.length > 0 && <section className="sec" id="subcollections">
          <div className="sh"><h2>Sub-collections</h2><span className="muted">{subcollectionItems.length} SUB-COLLECTIONS</span></div>
          <CardGrid items={subcollectionItems} />
        </section>}
        {topicItems.length > 0 && <section className="sec" id="topics">
          <div className="sh"><h2>Topics</h2><span className="muted">{topicItems.length} TOPICS</span></div>
          <Spotlight items={topicItems.slice(0, 5)} />
          {topicItems.length > 5 && <div className="more"><CardGrid items={topicItems.slice(5)} /></div>}
        </section>}
      </> : <div className="dl" id="overview">
        <div>
          {resourceSectionsToShow.map(section => <section className="sec-block" id={sectionId(section.label)} key={section.label}>
            <h2>{section.label} <span className="muted">{section.resources.length}</span></h2>
            <div className="rs">{section.resources.map((resource, index) => <a className="res" href={resource.href} target="_blank" rel="noreferrer" key={`${resource.href}-${index}`}><i className="ic">{section.icon}</i><div><b>{resource.title}</b><span>{resource.description ?? new URL(resource.href).hostname.replace("www.", "")}</span></div><em className="go">↗</em></a>)}</div>
          </section>)}
        </div>
        <aside className="box">
          <h3>At a glance</h3>
          <p className="muted">{total} curated resources across {resourceSectionsToShow.length} sections.</p>
          {generatedFile && <p className="muted">Last updated {shortDate(generatedFile.lastModified)}</p>}
          <div className="box-list">{resourceSectionsToShow.map(section => <a href={`#${sectionId(section.label)}`} key={section.label}>{section.label} <b>{section.resources.length}</b></a>)}</div>
        </aside>
      </div>}
      {generatedFolder && subcollectionItems.length === 0 && topicItems.length === 0 && <p className="empty">No topics in this section yet.</p>}
      <section className="cta">
        <h3>Missing a resource?</h3>
        <p>Suggest a resource through a pull request and it can land in the next update.</p>
        <a className="btn pri" href="https://github.com/meysamhadeli/awesome-dotnet-tips/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Contribute a resource</a>
      </section>
    </main>
    <SiteFooter />
  </>;
}
