import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { useViewer } from "@/bim/ViewerProvider";
import { collectBranchIds } from "@/bim/viewer";
import { prettifyCategory } from "@/bim/categories";
import type { TreeNode } from "@/bim/types";
import { useViewerStore } from "@/state/useViewerStore";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";

/**
 * The IFC spatial hierarchy (project → site → building → storey → element).
 * Selecting a node highlights it in the viewport, which is the main way to move
 * between the model list and the 3D view.
 */
export function SpatialTreePanel() {
  const viewer = useViewer();
  const models = useViewerStore((state) => state.models);
  const selection = useViewerStore((state) => state.selection);

  const [trees, setTrees] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");

  const modelIds = useMemo(() => models.map((model) => model.id).join("|"), [models]);

  useEffect(() => {
    let cancelled = false;
    if (!modelIds) {
      setTrees([]);
      return;
    }
    setLoading(true);
    void Promise.all(
      modelIds.split("|").map((id) => viewer.getSpatialTree(id)),
    ).then((results) => {
      if (cancelled) return;
      const roots = results.flat();
      setTrees(roots);
      // Open down to the storeys so the tree is immediately useful.
      const open = new Set<string>();
      for (const root of roots) expandTo(root, 4, open);
      setExpanded(open);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [viewer, modelIds]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return trees;
    return trees
      .map((tree) => filterTree(tree, needle))
      .filter((tree): tree is TreeNode => tree !== null);
  }, [trees, query]);

  // While searching, every surviving branch is shown open — a collapsed match
  // is the same as no match at all.
  const openKeys = useMemo(() => {
    if (!query.trim()) return expanded;
    const all = new Set<string>();
    for (const tree of filtered) collectKeys(tree, all);
    return all;
  }, [query, expanded, filtered]);

  const selectedKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const [modelId, ids] of Object.entries(selection)) {
      for (const id of ids) keys.add(`${modelId}:${id}`);
    }
    return keys;
  }, [selection]);

  if (models.length === 0) {
    return (
      <EmptyState
        icon="tree"
        title="Nothing to explore yet"
        description="The spatial structure appears once a model is loaded."
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative border-b border-shell-200 p-2 dark:border-shell-700/60">
        <Icon
          name="search"
          size={14}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-shell-400"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter by name or category"
          aria-label="Filter the spatial structure"
          className="h-8 w-full rounded-lg border border-shell-200 bg-white pl-7 pr-2 text-xs text-shell-800 placeholder:text-shell-400 dark:border-shell-700 dark:bg-shell-800 dark:text-shell-100"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-shell-500">
          <Spinner /> Reading spatial structure…
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto py-1" role="tree">
          {filtered.map((tree) => (
            <TreeRow
              key={tree.key}
              node={tree}
              depth={0}
              openKeys={openKeys}
              selectedKeys={selectedKeys}
              onToggle={(key) =>
                setExpanded((previous) => {
                  const next = new Set(previous);
                  if (next.has(key)) next.delete(key);
                  else next.add(key);
                  return next;
                })
              }
              // Selecting a group node selects everything under it, so a
              // storey or a category can be picked in one click.
              onSelect={(node) =>
                void viewer.select({
                  [node.modelId]: collectBranchIds(node),
                })
              }
            />
          ))}
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-shell-500">
              Nothing matches “{query}”.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface RowProps {
  node: TreeNode;
  depth: number;
  openKeys: Set<string>;
  selectedKeys: Set<string>;
  onToggle: (key: string) => void;
  onSelect: (node: TreeNode) => void;
}

function TreeRow({ node, depth, openKeys, selectedKeys, onToggle, onSelect }: RowProps) {
  const hasChildren = node.children.length > 0;
  const isOpen = openKeys.has(node.key);
  const isSelected = selectedKeys.has(node.key);

  return (
    <div role="treeitem" aria-expanded={hasChildren ? isOpen : undefined}>
      <div
        className={clsx(
          "flex h-7 cursor-default items-center gap-1 pr-2 text-xs",
          isSelected
            ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
            : "hover:bg-shell-200/60 dark:hover:bg-shell-800",
        )}
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden={!hasChildren}
          onClick={() => hasChildren && onToggle(node.key)}
          className={clsx(
            "grid size-4 shrink-0 place-items-center rounded text-shell-400",
            hasChildren ? "hover:text-shell-700 dark:hover:text-white" : "invisible",
          )}
        >
          <Icon name={isOpen ? "chevronDown" : "chevronRight"} size={12} />
        </button>

        <button
          type="button"
          onClick={() => onSelect(node)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          title={`${node.name} — ${prettifyCategory(node.category)}`}
        >
          <span className="truncate">{node.name}</span>
          {node.localId !== null && (
            <span className="shrink-0 text-[10px] text-shell-400 dark:text-shell-500">
              {prettifyCategory(node.category)}
            </span>
          )}
        </button>
      </div>

      {hasChildren &&
        isOpen &&
        node.children.map((child) => (
          <TreeRow
            key={child.key}
            node={child}
            depth={depth + 1}
            openKeys={openKeys}
            selectedKeys={selectedKeys}
            onToggle={onToggle}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}

function expandTo(node: TreeNode, depth: number, out: Set<string>) {
  if (depth <= 0) return;
  out.add(node.key);
  for (const child of node.children) expandTo(child, depth - 1, out);
}

function collectKeys(node: TreeNode, out: Set<string>) {
  out.add(node.key);
  for (const child of node.children) collectKeys(child, out);
}

/** Keeps a node when it matches, or when any descendant does. */
function filterTree(node: TreeNode, needle: string): TreeNode | null {
  const children = node.children
    .map((child) => filterTree(child, needle))
    .filter((child): child is TreeNode => child !== null);

  const matches =
    node.name.toLowerCase().includes(needle) ||
    node.category.toLowerCase().includes(needle);

  if (!matches && children.length === 0) return null;
  return { ...node, children };
}
