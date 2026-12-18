import { defineArrayMember, defineField, defineType } from "sanity";
import { ThLargeIcon } from "@sanity/icons/ThLarge";

import { TablePasteInput } from "../../components/TablePasteInput";

type Row = { cells?: string[] };

/**
 * A plain data table. The first row is the header; numeric columns are
 * right-aligned on the site automatically. Paste from a spreadsheet to fill it.
 */
export const dataTable = defineType({
  name: "dataTable",
  title: "Table",
  icon: ThLargeIcon,
  type: "object",
  components: { input: TablePasteInput },
  fields: [
    defineField({
      name: "caption",
      type: "string",
      description: "Shown under the table and read out as its name, e.g. \"Regression results, 31 datasets\".",
    }),
    defineField({
      name: "rowHeaders",
      title: "First column labels the rows",
      type: "boolean",
      initialValue: true,
      description: "Bolds the first column and marks it as the row's name for screen readers.",
    }),
    defineField({
      name: "rows",
      type: "array",
      description: "The first row is the header.",
      of: [
        defineArrayMember({
          name: "tableRow",
          title: "Row",
          type: "object",
          fields: [defineField({ name: "cells", type: "array", of: [defineArrayMember({ type: "string" })] })],
          preview: {
            select: { cells: "cells" },
            prepare: ({ cells }: { cells?: string[] }) => ({ title: (cells ?? []).join("  ·  ") || "Empty row" }),
          },
        }),
      ],
      validation: (rule) =>
        rule.min(2).custom((rows: Row[] | undefined) => {
          const widths = new Set((rows ?? []).map((r) => r.cells?.length ?? 0));
          return widths.size > 1 ? "Every row needs the same number of cells." : true;
        }),
    }),
  ],
  preview: {
    select: { caption: "caption", rows: "rows" },
    prepare({ caption, rows }: { caption?: string; rows?: Row[] }) {
      const n = rows?.length ?? 0;
      const cols = rows?.[0]?.cells?.length ?? 0;
      return { title: caption || rows?.[0]?.cells?.join(", ") || "Table", subtitle: `Table · ${Math.max(0, n - 1)} rows × ${cols} columns` };
    },
  },
});
