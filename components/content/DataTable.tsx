// A post-body data table: header row, optional row labels, numbers right-aligned.

export type DataTableValue = {
  caption?: string | null;
  rowHeaders?: boolean | null;
  rows?: { _key?: string; cells?: (string | null)[] | null }[] | null;
};

// "0.841", "1,389", "$8.05", "22.1%", "−3", "3618 s", "<0.02", plus blanks and dashes.
const NUMERIC = /^(?:[<>≈~]?\s*[-+−]?[$€£]?\d[\d,]*(?:\.\d+)?\s*(?:%|s|ms|x|×)?|[-–—]?)$/;

export function DataTable({ value }: { value: DataTableValue }) {
  const rows = (value.rows ?? []).map((r) => (r.cells ?? []).map((c) => (c ?? "").trim()));
  if (rows.length < 2) return null;
  const [head, ...body] = rows;
  const width = Math.max(...rows.map((r) => r.length));
  const rowHeaders = value.rowHeaders ?? true;
  // A column is numeric when every body cell in it is a number (or empty) and at least one is.
  const numeric = Array.from({ length: width }, (_, c) =>
    body.every((r) => NUMERIC.test(r[c] ?? "")) && body.some((r) => /\d/.test(r[c] ?? "")),
  );
  const align = (c: number) => (numeric[c] ? "text-right tabular-nums" : "text-left");
  const keyOf = (i: number) => value.rows?.[i + 1]?._key ?? String(i);

  return (
    <figure className="my-8 max-w-[46rem]">
      <div
        className="overflow-x-auto"
        // Wide tables scroll sideways on phones; focusable so keyboards can scroll them too.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={value.caption ?? `Table: ${head.join(", ")}`}
      >
        <table className="w-full border-collapse font-body text-[0.9375rem] leading-snug text-ink">
          <thead>
            <tr className="border-b-2 border-[color:var(--color-xiketic)]">
              {Array.from({ length: width }, (_, c) => (
                <th
                  key={c}
                  scope="col"
                  className={`px-3 pb-2 pt-1 align-bottom text-[0.8125rem] font-semibold text-heading first:pl-0 last:pr-0 ${align(c)}`}
                >
                  {head[c] ?? ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, i) => (
              <tr key={keyOf(i)} className="border-b border-[rgba(18,20,32,0.12)] transition-colors hover:bg-[rgba(0,147,233,0.04)]">
                {Array.from({ length: width }, (_, c) => {
                  const cell = r[c] ?? "";
                  const cls = `px-3 py-2.5 align-top first:pl-0 last:pr-0 ${align(c)}`;
                  return c === 0 && rowHeaders ? (
                    <th key={c} scope="row" className={`${cls} font-medium text-heading`}>
                      {cell}
                    </th>
                  ) : (
                    <td key={c} className={cls}>
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {value.caption ? (
        <figcaption className="mt-3 font-body text-[13px] text-muted">{value.caption}</figcaption>
      ) : null}
    </figure>
  );
}
