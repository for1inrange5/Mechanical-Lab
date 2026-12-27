import Tex from './Tex.jsx';

export default function ConceptCards({ concept }) {
  return (
    <section className="surface-card p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b hairline pb-4">
        <div>
          <h2 className="text-[16px] font-medium text-inkPrimary">{concept.heading}</h2>
          <p className="text-[13px] text-inkSecondary mt-1">{concept.intro}</p>
        </div>
        <div className="font-mono text-[12px] text-inkMuted tabular-nums shrink-0">{concept.badge}</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {concept.cards.map((c, idx) => (
          <div key={idx} className="surface-raised p-4 flex flex-col gap-2.5">
            <div className="text-[13px] font-medium text-inkPrimary">{c.title}</div>
            <div className={`py-1 ${c.color} overflow-x-auto`}>
              <Tex math={c.tex} display={true} />
            </div>
            <p className="text-[13px] text-inkSecondary leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
