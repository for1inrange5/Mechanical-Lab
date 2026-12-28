import { useEffect, useRef } from 'react';
import { SCENARIOS } from '../data/scenarios.js';
import LucideIcon from './LucideIcon.jsx';

// Tab pemilih skenario: varian "stacked" untuk sidebar desktop, "chips" untuk bar atas mobile.
export default function ScenarioTabs({ mode, onSelect, variant = 'stacked', ariaLabel = 'Skenario simulasi' }) {
  const isChips = variant === 'chips';
  const activeTabRef = useRef(null);

  useEffect(() => {
    if (isChips && activeTabRef.current) {
      activeTabRef.current.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    }
  }, [isChips, mode]);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={isChips ? 'scenario-chips w-full min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar' : 'flex flex-col gap-1'}
    >
      {SCENARIOS.map((sc) => {
        const active = mode === sc.id;
        return (
          <button
            key={sc.id}
            ref={active ? activeTabRef : undefined}
            type="button"
            role="tab"
            aria-selected={active}
            data-active={String(active)}
            title={isChips ? sc.label : undefined}
            aria-label={isChips ? sc.label : undefined}
            onClick={() => onSelect(sc.id)}
            className={
              isChips
                ? 'mode-tab h-10 px-2.5 flex items-center gap-1.5 text-[12.5px] shrink-0 whitespace-nowrap'
                : 'mode-tab w-full h-9 px-2.5 flex items-center gap-2 text-[14px]'
            }
          >
            <LucideIcon name={sc.icon} className={isChips ? 'w-3.5 h-3.5 text-inkMuted shrink-0' : 'w-4 h-4 text-inkMuted'} />
            <span className={isChips ? '' : 'truncate'}>{isChips ? sc.shortLabel : sc.label}</span>
          </button>
        );
      })}
    </div>
  );
}
