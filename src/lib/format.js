// Format angka gaya Indonesia: koma desimal, satu angka di belakang koma.
export const fmt1 = (n) => (Number.isFinite(n) ? n.toFixed(1).replace('.', ',') : '0,0');
export const fmtDot1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '0.0');
export const fmtSigned1 = (n) => {
  if (!Number.isFinite(n) || Math.abs(n) < 0.05) return '0,0';
  return (n > 0 ? '+' : '−') + Math.abs(n).toFixed(1).replace('.', ',');
};
