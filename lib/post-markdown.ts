// Posts as Markdown for assistants (/blog/<slug>.md, llms.txt, "Read with").
import type { PostNotes } from "@/lib/citations";
import { stripNotation } from "@/lib/code-notation";
import { diagramToMarkdown, type DiagramBlockLike } from "@/lib/diagram-markdown";
import { SITE_URL } from "@/lib/site";
import { urlFor } from "@/sanity/image";

type Span = { _type: "span"; text?: string; marks?: string[] };
type MarkDef = { _key: string; _type: string; href?: string };
type Notes = Pick<PostNotes, "citationByMark" | "sidenoteByMark">;
type Block = {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: (Span | { _type: string })[];
  markDefs?: MarkDef[];
  // image
  asset?: unknown;
  alt?: string;
  // code (and each codeTabs tab)
  label?: string;
  language?: string;
  filename?: string;
  code?: string;
  output?: string;
  // codeTabs
  tabs?: Block[];
  // walkthrough
  steps?: { title?: string; text?: Block[]; lines?: string; page?: number }[];
  diagram?: DiagramBlockLike;
  // callout
  tone?: string;
  title?: string;
  collapsed?: boolean;
  body?: Block[];
  // dataTable
  rows?: { cells?: (string | null)[] | null }[];
} & DiagramBlockLike;

// Callouts become GitHub-style alerts, which assistants read as asides.
const ALERT: Record<string, [string, string]> = {
  note: ["NOTE", "Note"],
  tip: ["TIP", "Tip"],
  warning: ["WARNING", "Gotcha"],
  deep: ["NOTE", "Under the hood"],
};

function codeToMarkdown(b: Block, heading?: string): string[] {
  const out: string[] = [];
  const title = [heading, b.filename ? `\`${b.filename}\`` : null].filter(Boolean).join(" — ");
  if (title) out.push(`_${title}_`);
  const { code, isDiff } = stripNotation(b.code ?? "");
  out.push(`\`\`\`${isDiff ? "diff" : (b.language ?? "")}`, code, "```");
  if (b.output) out.push("", "Output:", "```", b.output, "```");
  return out;
}

export type PostForMarkdown = {
  title?: string | null;
  summary?: string | null;
  category?: string | null;
  date?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  tags?: string[] | null;
  body?: unknown[] | null;
  coverDiagram?: DiagramBlockLike | null;
};

const DECORATOR: Record<string, [string, string]> = {
  strong: ["**", "**"],
  em: ["_", "_"],
  code: ["`", "`"],
  "strike-through": ["~~", "~~"],
};

function spansToMarkdown(block: Block, notes?: Notes) {
  const defs = new Map((block.markDefs ?? []).map((d) => [d._key, d]));
  return (block.children ?? [])
    .map((child) => {
      if (child._type !== "span") return "";
      const span = child as Span;
      let text = span.text ?? "";
      if (!text) return "";
      for (const mark of span.marks ?? []) {
        const deco = DECORATOR[mark];
        if (deco) text = `${deco[0]}${text}${deco[1]}`;
        const def = defs.get(mark);
        if (def?._type === "link" && def.href) text = `[${text}](${def.href})`;
        const cited = notes?.citationByMark[mark];
        if (cited) text = `[${text}](${cited.url})`;
        const n = notes?.sidenoteByMark[mark];
        if (n) text = `${text}[^${n}]`;
      }
      return text;
    })
    .join("");
}

function tableToMarkdown(b: Block): string[] {
  const rows = (b.rows ?? []).map((r) => (r.cells ?? []).map((c) => (c ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ")));
  if (rows.length < 2) return [];
  const width = Math.max(...rows.map((r) => r.length));
  const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? "").join(" | ")} |`;
  const out = [line(rows[0]), `|${" --- |".repeat(width)}`, ...rows.slice(1).map(line)];
  if (b.caption) out.push("", `_${b.caption}_`);
  return out;
}

function pageNamesOf(diagram?: DiagramBlockLike): string[] {
  try {
    const pages = JSON.parse(diagram?.pages ?? "[]") as { name?: string }[];
    return Array.isArray(pages) ? pages.map((p, i) => p.name || `Page ${i + 1}`) : [];
  } catch {
    return [];
  }
}

function blocksToMarkdown(blocks: Block[], notes?: Notes): string {
  const out: string[] = [];
  let numbered = 0;
  blocks.forEach((b, i) => {
    const prev = blocks[i - 1];
    // Blank line between blocks, except consecutive list items.
    if (out.length && !(b.listItem && prev?.listItem)) out.push("");
    if (!b.listItem) numbered = 0;

    switch (b._type) {
      case "block": {
        const text = spansToMarkdown(b, notes);
        if (b.listItem) {
          const indent = "  ".repeat(Math.max(0, (b.level ?? 1) - 1));
          numbered = b.listItem === "number" ? numbered + 1 : 0;
          out.push(`${indent}${b.listItem === "number" ? `${numbered}.` : "-"} ${text}`);
        } else if (b.style === "h2") out.push(`## ${text}`);
        else if (b.style === "h3") out.push(`### ${text}`);
        else if (b.style === "h4") out.push(`#### ${text}`);
        else if (b.style === "blockquote") out.push(`> ${text}`);
        else out.push(text);
        break;
      }
      case "image": {
        if (!b.asset) break;
        const url = urlFor(b as never).width(1200).url();
        out.push(`![${b.alt ?? ""}](${url})`);
        break;
      }
      case "code":
        out.push(...codeToMarkdown(b, b.label));
        break;
      case "codeTabs":
        (b.tabs ?? []).forEach((tab, t) => {
          if (t) out.push("");
          out.push(...codeToMarkdown(tab, tab.label ?? tab.language));
        });
        if (b.caption) out.push("", `_${b.caption}_`);
        break;
      case "walkthrough": {
        out.push(`**Walkthrough${b.title ? `: ${b.title}` : ""}**`, "");
        if (b.code && typeof b.code === "object") out.push(...codeToMarkdown(b.code as Block), "");
        const pageNames = pageNamesOf(b.diagram);
        (b.steps ?? []).forEach((s, n) => {
          const where = [
            s.lines ? `lines ${s.lines}` : null,
            s.page && pageNames[s.page - 1] ? `diagram: ${pageNames[s.page - 1]}` : null,
          ].filter(Boolean);
          const text = blocksToMarkdown(s.text ?? [], notes).replace(/\n+/g, " ");
          out.push(`${n + 1}. **${s.title ?? `Step ${n + 1}`}**${where.length ? ` _(${where.join(" · ")})_` : ""}${text ? ` — ${text}` : ""}`);
        });
        if (b.diagram?.svg) out.push("", diagramToMarkdown(b.diagram));
        break;
      }
      case "callout": {
        const [kind, name] = ALERT[b.tone ?? "note"] ?? ALERT.note;
        const inner = blocksToMarkdown(b.body ?? [], notes);
        // The alert marker already says "Tip"/"Note"; name it only alongside a
        // title, or when it differs from the marker ("Under the hood").
        const head = b.title ? [`**${name}: ${b.title}**`, ""] : name.toUpperCase() !== kind ? [`**${name}**`, ""] : [];
        out.push(`> [!${kind}]`, ...[...head, ...inner.split("\n")].map((l) => (l ? `> ${l}` : ">")));
        break;
      }
      case "diagram":
        out.push(diagramToMarkdown(b));
        break;
      case "dataTable":
        out.push(...tableToMarkdown(b));
        break;
    }
  });
  return out.join("\n");
}

/** Full Markdown document for a post, with front matter-ish header. */
export function postToMarkdown(post: PostForMarkdown, url: string, notes?: PostNotes): string {
  const meta = [
    post.category ? `Category: ${post.category}` : null,
    post.date ?? post.startDate ? `Date: ${post.date ?? post.startDate}${post.endDate ? ` → ${post.endDate}` : ""}` : null,
    post.tags?.length ? `Tags: ${post.tags.join(", ")}` : null,
    `Canonical: ${url}`,
  ].filter(Boolean);

  const parts = [`# ${post.title ?? "Untitled"}`, ""];
  if (post.summary) parts.push(`> ${post.summary}`, "");
  parts.push(...meta.map((m) => `- ${m}`), "");
  if (post.coverDiagram?.svg) parts.push(diagramToMarkdown(post.coverDiagram, "##"), "");
  parts.push(blocksToMarkdown((post.body ?? []) as Block[], notes));
  if (notes?.sidenotes.length) {
    parts.push("", ...notes.sidenotes.map((s) => `[^${s.n}]: ${s.note.replace(/\s*\n\s*/g, " ")}`));
  }
  if (notes?.citations.length) {
    parts.push("", "## Sources", "");
    for (const c of notes.citations) {
      const title = c.title ? ` — ${c.title}` : "";
      const detail = c.detail ? ` (${c.detail})` : "";
      parts.push(`${c.n}. [${c.label}](${c.url})${title}${detail}`);
    }
  }
  return `${parts.join("\n").trim()}\n`;
}

export const postUrl = (section: "blog" | "projects", slug: string) => `${SITE_URL}/${section}/${slug}`;
export const postMarkdownUrl = (section: "blog" | "projects", slug: string) => `${postUrl(section, slug)}.md`;
