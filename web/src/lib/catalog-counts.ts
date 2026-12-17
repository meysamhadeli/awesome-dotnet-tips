import type { DocFile, DocFolder } from "../generated/docs-catalog";

type Node = Pick<DocFolder, "files" | "folders">;

export const topicsIn = (node: Node): DocFile[] => [...node.files, ...node.folders.flatMap(topicsIn)];
export const resourcesIn = (node: Node) => topicsIn(node).reduce((total, file) => total + file.resourceCount, 0);
export const latestIn = (node: Node) => topicsIn(node).map(file => file.lastModified).sort((left, right) => Date.parse(right) - Date.parse(left))[0] ?? "";
