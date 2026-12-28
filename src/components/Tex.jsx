import { useMemo } from 'react';
import katex from 'katex';
import { TEX_FALLBACK } from '../data/texFallback.js';

// Fallback HTML/CSS sederhana bila KaTeX gagal merender persamaan.
function fallbackHtml(math) {
  if (TEX_FALLBACK[math]) return TEX_FALLBACK[math];
  return `<span class="math-fb">${math
    .replace(/\\cdot/g, '·')
    .replace(/\\;\\text\{([^}]+)\}/g, ' $1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\/g, '')}</span>`;
}

// Komponen rendering persamaan LaTeX (KaTeX) dengan fallback otomatis.
export default function Tex({ math, display = false, className = '' }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, { displayMode: display, throwOnError: false });
    } catch {
      return fallbackHtml(math);
    }
  }, [math, display]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

// Render teks polos dengan potongan LaTeX inline di antara `$...$`.
export function RichText({ text, className = '' }) {
  if (typeof text !== 'string' || !text.includes('$')) return text;
  const parts = text.split(/(\$[^$]+\$)/g);
  const nodes = parts.map((part, idx) => (
    part.startsWith('$') && part.endsWith('$') && part.length > 2
      ? <Tex key={idx} math={part.slice(1, -1)} />
      : part
  ));
  return className ? <span className={className}>{nodes}</span> : <>{nodes}</>;
}
