interface SymbolProps {
  activeCount?: number;
  className?: string;
}

const STROKES = [
  { x: 340, y: 990, width: 1000 },
  { x: 1340, y: 1300, width: 320 },
  { x: 1340, y: 1610, width: 320 },
  { x: 1660, y: 1920, width: 1000 },
];

export default function Symbol({ activeCount = 4, className }: SymbolProps) {
  return (
    <svg viewBox="340 990 2320 1020" className={className} aria-hidden="true">
      {STROKES.map((s, i) => (
        <rect
          key={i}
          data-stroke={i}
          x={s.x}
          y={s.y}
          width={s.width}
          height={90}
          rx={25}
          ry={25}
          fill={
            i === activeCount - 1
              ? 'var(--color-spot)'
              : i < activeCount
                ? 'var(--color-papel)'
                : 'var(--color-borda)'
          }
          style={{ transition: 'fill 400ms ease' }}
        />
      ))}
    </svg>
  );
}