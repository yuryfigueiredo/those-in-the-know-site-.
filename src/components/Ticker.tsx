const ITEMS = [
  'algodão peruano',
  'caimento oversized',
  'R$ 249',
  'drop 01 — 3 peças',
  'só pra quem sabe',
  'rio de janeiro',
];

export default function Ticker() {
  return (
    <div data-test="ticker" className="ticker border-y border-borda bg-void py-3" aria-hidden="true">
      <div className="ticker-track font-mono text-xs tracking-widest text-fumaca">
        {[0, 1].map((half) => (
          <span key={half} className="ticker-half">
            {ITEMS.map((item) => (
              <span key={item} className="mx-6 whitespace-nowrap">
                {item} <span className="text-spot">—</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}