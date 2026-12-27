import LucideIcon from './LucideIcon.jsx';

// Tombol Jeda/Lanjut + Ulang. Varian "compact" dipakai di bar atas mobile.
// Saat staticMode aktif (0. Calculus), tombol Jeda/Lanjut disembunyikan karena grafik bersifat statis.
export default function PlaybackButtons({ running, onToggle, onReset, compact = false, staticMode = false }) {
  if (compact) {
    return (
      <>
        {!staticMode && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={running ? 'Jeda simulasi' : 'Lanjutkan simulasi'}
            className="btn-primary h-10 px-3 flex items-center justify-center gap-1.5 text-[12px] font-medium"
          >
            <LucideIcon name={running ? 'pause' : 'play'} className="w-3.5 h-3.5" />
            <span>{running ? 'Jeda' : 'Lanjut'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          aria-label="Ulang simulasi"
          className="btn-secondary h-10 px-3 flex items-center justify-center gap-1.5 text-[12px]"
        >
          <LucideIcon name="rotate-ccw" className="w-3.5 h-3.5 text-inkSecondary" />
          <span>Ulang</span>
        </button>
      </>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {staticMode ? (
        <div className="surface-raised h-9 px-3 flex-1 flex items-center gap-2 text-[12px] text-inkSecondary">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
          <span>Mode teori (statis)</span>
        </div>
      ) : (
        <button type="button" onClick={onToggle} className="btn-primary h-9 px-3 flex-1 flex items-center justify-center gap-2 text-[13px] font-medium">
          <LucideIcon name={running ? 'pause' : 'play'} className="w-4 h-4" />
          <span>{running ? 'Jeda' : 'Lanjut'}</span>
        </button>
      )}
      <button type="button" onClick={onReset} className="btn-secondary h-9 px-3 flex items-center justify-center gap-1.5 text-[13px]">
        <LucideIcon name="rotate-ccw" className="w-4 h-4 text-inkSecondary" />
        <span>Ulang</span>
      </button>
    </div>
  );
}
