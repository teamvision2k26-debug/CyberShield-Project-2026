import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  isLight?: boolean;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

const CodeBlock: React.FC<{ language: string; code: string; isLight: boolean }> = ({
  language,
  code,
  isLight,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className={`my-2.5 rounded-xl overflow-hidden border ${
        isLight
          ? 'bg-slate-900 border-slate-300 text-slate-100'
          : 'bg-[#030714] border-cyan-400/25 text-slate-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-1.5 bg-slate-950/90 border-b border-white/10 text-[11px]">
        <span className="font-mono font-semibold text-cyan-300 uppercase tracking-wide">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300 font-semibold">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineNodes(text: string, isLight: boolean, keyPrefix: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<)]+)|\*[^*]+\*)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={key} className={isLight ? 'font-bold text-slate-900' : 'font-bold text-white'}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={key}
          className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono ${
            isLight
              ? 'bg-slate-200/80 text-indigo-900'
              : 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/20'
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const mdLink = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (mdLink && isSafeHttpUrl(mdLink[2])) {
        nodes.push(
          <a
            key={key}
            href={mdLink[2]}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-0.5 underline underline-offset-2 font-medium ${
              isLight ? 'text-blue-700 hover:text-blue-900' : 'text-cyan-300 hover:text-cyan-200'
            }`}
          >
            <span>{mdLink[1]}</span>
            <ExternalLink className="w-3 h-3 inline" />
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (/^https?:\/\//i.test(token) && isSafeHttpUrl(token)) {
      nodes.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline underline-offset-2 break-all ${
            isLight ? 'text-blue-700 hover:text-blue-900' : 'text-cyan-300 hover:text-cyan-200'
          }`}
        >
          {token}
        </a>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

const TextSegment: React.FC<{ text: string; isLight: boolean }> = ({ text, isLight }) => {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Markdown Table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|/.test(lines[i + 1])
    ) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      elements.push(
        <div
          key={`tbl-${i}`}
          className={`my-2.5 overflow-x-auto rounded-xl border ${
            isLight ? 'border-slate-200 bg-white' : 'border-cyan-400/20 bg-[#050C22]'
          }`}
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={isLight ? 'bg-slate-100 text-slate-900' : 'bg-cyan-500/12 text-cyan-200'}>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2 font-bold border-b border-white/10">
                    {renderInlineNodes(h, isLight, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    isLight
                      ? 'border-t border-slate-200 text-slate-700'
                      : 'border-t border-white/10 text-slate-200'
                  }
                >
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 align-top">
                      {renderInlineNodes(cell, isLight, `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls =
        level === 1
          ? 'text-base font-extrabold mt-2.5 mb-1'
          : level === 2
            ? 'text-sm font-extrabold mt-2 mb-1'
            : 'text-xs font-bold mt-1.5 mb-0.5';
      elements.push(
        <div
          key={`h-${i}`}
          className={`${cls} ${isLight ? 'text-slate-900' : 'text-cyan-200'}`}
        >
          {renderInlineNodes(headingMatch[2], isLight, `h-${i}`)}
        </div>
      );
      i++;
      continue;
    }

    // Horizontal Rule
    if (/^[-*_]{3,}$/.test(trimmed)) {
      elements.push(
        <hr
          key={`hr-${i}`}
          className={`my-2 ${isLight ? 'border-slate-200' : 'border-white/10'}`}
        />
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className={`my-2 px-3 py-2 rounded-lg border text-xs italic ${
            isLight
              ? 'bg-slate-100 border-slate-300 text-slate-700'
              : 'bg-cyan-500/8 border-cyan-400/25 text-cyan-100'
          }`}
        >
          {quoteLines.map((ql, qIdx) => (
            <div key={qIdx}>{renderInlineNodes(ql, isLight, `bq-${i}-${qIdx}`)}</div>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered List
    if (/^[-*•]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        listItems.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-1.5 pl-4 space-y-1 list-disc">
          {listItems.map((item, liIdx) => (
            <li key={liIdx} className="text-xs sm:text-[13px] leading-relaxed">
              {renderInlineNodes(item, isLight, `ul-${i}-${liIdx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        listItems.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-1.5 pl-5 space-y-1 list-decimal">
          {listItems.map((item, liIdx) => (
            <li key={liIdx} className="text-xs sm:text-[13px] leading-relaxed">
              {renderInlineNodes(item, isLight, `ol-${i}-${liIdx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    elements.push(
      <p key={`p-${i}`} className="text-xs sm:text-[13px] leading-relaxed my-1">
        {renderInlineNodes(trimmed, isLight, `p-${i}`)}
      </p>
    );
    i++;
  }

  return <>{elements}</>;
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  isLight = false,
}) => {
  // Split fenced code blocks ```lang ... ``` cleanly (supports unclosed fence while streaming!)
  const segments: Array<{ type: 'text' | 'code'; content: string; lang?: string }> = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)(?:```|$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: content.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      lang: match[1] || 'code',
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = fenceRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({
      type: 'text',
      content: content.slice(lastIndex),
    });
  }

  return (
    <div className={isLight ? 'text-slate-800 space-y-1' : 'text-slate-100 space-y-1'}>
      {segments.map((seg, idx) =>
        seg.type === 'code' ? (
          <CodeBlock key={idx} language={seg.lang || 'code'} code={seg.content} isLight={isLight} />
        ) : (
          <TextSegment key={idx} text={seg.content} isLight={isLight} />
        )
      )}
    </div>
  );
};
