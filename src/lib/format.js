// Format angka gaya Indonesia: koma desimal, satu angka di belakang koma.
export const fmt1 = (n) => (Number.isFinite(n) ? n.toFixed(1).replace('.', ',') : '0,0');
export const fmt2 = (n) => (Number.isFinite(n) ? n.toFixed(2).replace('.', ',') : '0,00');
export const fmt4 = (n) => (Number.isFinite(n) ? n.toFixed(4).replace('.', ',') : '0,0000');
export const fmtInt = (n) => {
  if (!Number.isFinite(n)) return '0';
  const r = Math.round(n);
  const body = Math.abs(r).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return r < 0 ? `−${body}` : body;
};
// Tampilkan 1 desimal jika bulat ke persepuluh, atau 2 desimal agar pembagian 60/40+bocor tetap eksak (mis. 1,35).
export const fmtFlow = (n) => {
  if (!Number.isFinite(n)) return '0,0';
  const r2 = Math.round(n * 100) / 100;
  return (Math.abs(r2 * 10 - Math.round(r2 * 10)) > 0.01 ? r2.toFixed(2) : r2.toFixed(1)).replace('.', ',');
};
export const fmtDot1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '0.0');
export const fmtTex1 = (n) => (Number.isFinite(n) ? n.toFixed(1).replace('.', '{,}') : '0{,}0');
export const fmtTex2 = (n) => (Number.isFinite(n) ? n.toFixed(2).replace('.', '{,}') : '0{,}00');
export const fmtTex4 = (n) => (Number.isFinite(n) ? n.toFixed(4).replace('.', '{,}') : '0{,}0000');
export const fmtTexInt = (n) => {
  if (!Number.isFinite(n)) return '0';
  const r = Math.round(n);
  const body = Math.abs(r).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return r < 0 ? `-${body}` : body;
};
export const fmtSignedTex1 = (n) => {
  if (!Number.isFinite(n) || Math.abs(n) < 0.05) return '0{,}0';
  return (n > 0 ? '+' : '-') + Math.abs(n).toFixed(1).replace('.', '{,}');
};
export const fmtSigned1 = (n) => {
  if (!Number.isFinite(n) || Math.abs(n) < 0.05) return '0,0';
  return (n > 0 ? '+' : '−') + Math.abs(n).toFixed(1).replace('.', ',');
};
