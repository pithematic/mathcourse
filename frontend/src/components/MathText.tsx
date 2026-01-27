import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function MathText({ text, className, style }: MathTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !text) return;

    let html = text;

    // 处理行内公式 $...$
    html = html.replace(/\$([^$]+)\$/g, (_, formula) => {
      try {
        return katex.renderToString(formula, {
          throwOnError: false,
          displayMode: false,
        });
      } catch (e) {
        console.error('KaTeX error:', e);
        return `$${formula}$`;
      }
    });

    // 处理图片标签 ![alt](src)
    // 图片路径格式: /api/images/01/01_02_fig1.png
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
      let imgSrc = src;
      // 如果是相对路径 /api/...，需要加上完整的 API 基础URL
      if (src.startsWith('/api/')) {
        imgSrc = API_BASE.replace('/api', '') + src;
      } else if (!src.startsWith('http')) {
        imgSrc = `${API_BASE}/images/${src}`;
      }
      return `<img src="${imgSrc}" alt="${alt}" style="max-width: 100%; margin: 8px 0; display: block;" />`;
    });

    // 处理换行
    html = html.replace(/\n/g, '<br/>');

    containerRef.current.innerHTML = html;
  }, [text]);

  return <div ref={containerRef} className={className} style={style} />;
}
