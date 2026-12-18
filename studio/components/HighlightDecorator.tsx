import type { BlockDecoratorProps } from "sanity";

/** Shows an About-section highlight in the editor the way the site paints it. */
export function highlightDecorator(color: string) {
  function HighlightDecorator(props: BlockDecoratorProps) {
    return <mark style={{ backgroundColor: color, color: "inherit" }}>{props.children}</mark>;
  }
  return HighlightDecorator;
}

/** Toolbar icon: a swatch in the highlight's colour. */
export function highlightIcon(color: string) {
  function HighlightIcon() {
    return (
      <span
        style={{
          display: "inline-block",
          width: "0.9em",
          height: "0.9em",
          borderRadius: 2,
          backgroundColor: color,
          border: "1px solid rgba(0,0,0,0.2)",
        }}
      />
    );
  }
  return HighlightIcon;
}
