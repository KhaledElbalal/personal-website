import { Button, Card, Flex, Stack, Text, TextArea } from "@sanity/ui";
import { useState } from "react";
import { set, type ObjectInputProps } from "sanity";

/** Splits pasted spreadsheet text (tabs) or CSV-ish text (commas, pipes) into rows of cells. */
export function parseTable(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() && !/^\s*\|?\s*:?-{2,}/.test(l));
  if (!lines.length) return [];
  const sep = lines[0].includes("\t") ? "\t" : lines[0].includes("|") ? "|" : ",";
  const rows = lines.map((l) => {
    const cells = l.split(sep).map((c) => c.trim());
    return sep === "|" ? cells.filter((_, i, a) => !((i === 0 || i === a.length - 1) && a[i] === "")) : cells;
  });
  const width = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => [...r, ...Array(width - r.length).fill("")]);
}

const key = () => Math.random().toString(36).slice(2, 10);

/** The default editor, plus a box to paste a whole table from a spreadsheet. */
export function TablePasteInput(props: ObjectInputProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const parsed = parseTable(text);

  const apply = () => {
    props.onChange(set(parsed.map((cells) => ({ _type: "tableRow", _key: key(), cells })), ["rows"]));
    setText("");
    setOpen(false);
  };

  return (
    <Stack space={3}>
      {open ? (
        <Card padding={3} radius={2} border>
          <Stack space={3}>
            <Text size={1} muted>
              Paste from a spreadsheet, CSV or a Markdown table. The first line becomes the header. This replaces the rows below.
            </Text>
            <TextArea rows={6} value={text} onChange={(e) => setText(e.currentTarget.value)} style={{ fontFamily: "monospace" }} />
            <Flex gap={2} align="center">
              <Button text="Replace rows" tone="primary" disabled={parsed.length < 2} onClick={apply} />
              <Button text="Cancel" mode="ghost" onClick={() => setOpen(false)} />
              {parsed.length ? (
                <Text size={1} muted>
                  {parsed.length - 1} rows × {parsed[0].length} columns
                </Text>
              ) : null}
            </Flex>
          </Stack>
        </Card>
      ) : (
        <Flex>
          <Button text="Paste a table…" mode="ghost" fontSize={1} onClick={() => setOpen(true)} />
        </Flex>
      )}
      {props.renderDefault(props)}
    </Stack>
  );
}
