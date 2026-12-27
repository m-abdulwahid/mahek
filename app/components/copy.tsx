/** Renders content copy, making any "[TODO: ...]" impossible to miss. */
export function Copy({ children }: { children: string }) {
  return children.split(/(\[TODO[^\]]*\])/).map((part, i) =>
    part.startsWith("[TODO") ? (
      <mark key={i} className="rounded border border-dashed border-gold bg-transparent px-1.5 text-[0.9em] text-ink">
        {part.slice(1, -1)}
      </mark>
    ) : (
      part
    ),
  );
}
