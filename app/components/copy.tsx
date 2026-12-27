/** Renders content copy, making any "[TODO: ...]" impossible to miss. */
export function Copy({ children }: { children: string }) {
  return children
    .split(/(\[TODO[^\]]*\])/)
    .map((part, i) =>
      part.startsWith("[TODO") ? (
        <mark key={i} className="rounded bg-gold/25 px-1 text-ink">
          {part}
        </mark>
      ) : (
        part
      ),
    );
}
