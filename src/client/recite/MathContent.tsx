import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Renders the small Markdown subset used by the recitation answers.
 *
 * The only HTML injected into the page comes from KaTeX rendering a trusted,
 * server-side content string. Everything else goes through React's text nodes.
 */
function Formula({ formula, display }: { formula: string; display: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
        output: 'htmlAndMathml',
      });
    } catch {
      // Content is validated in CI; never let one bad formula break the page.
      return null;
    }
  }, [formula, display]);

  if (!html) {
    return (
      <span className="font-mono text-xs text-rose-600 dark:text-rose-400 break-all">
        {formula}
      </span>
    );
  }

  if (display) {
    return (
      <div className="recite-math-display my-2 max-w-full overflow-x-auto">
        <span dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  }
  return (
    <span
      className="recite-math-inline"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Split plain text into text / `$...$` / `**bold**` nodes. */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\$[^$]+\$)/g);
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, partIndex) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      nodes.push(
        <Formula key={`${keyPrefix}-m-${partIndex}`} formula={part.slice(1, -1)} display={false} />
      );
      return;
    }

    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    boldParts.forEach((boldPart, boldIndex) => {
      if (boldPart.startsWith('**') && boldPart.endsWith('**') && boldPart.length > 4) {
        nodes.push(
          <strong key={`${keyPrefix}-b-${partIndex}-${boldIndex}`}>
            {boldPart.slice(2, -2)}
          </strong>
        );
      } else if (boldPart) {
        nodes.push(
          <React.Fragment key={`${keyPrefix}-t-${partIndex}-${boldIndex}`}>
            {boldPart}
          </React.Fragment>
        );
      }
    });
  });

  return nodes;
}

/**
 * Render the answer body.
 *
 * Supported constructs, one per line (blank lines separate paragraphs):
 *  - `$$ ... $$` display math (possibly multi-line)
 *  - `- ` bullet items
 *  - `> ` note / callout
 *  - plain text with `$...$` inline math and `**bold**`
 */
export const MathContent: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const nodes = useMemo(() => {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const output: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      if (trimmed.startsWith('$$')) {
        let formula = trimmed.slice(2);
        let closed = false;
        if (formula.endsWith('$$')) {
          formula = formula.slice(0, -2);
          closed = true;
        }
        i += 1;
        while (!closed && i < lines.length) {
          const next = lines[i];
          const nextTrimmed = next.trim();
          i += 1;
          if (nextTrimmed.endsWith('$$')) {
            formula += `\n${nextTrimmed.slice(0, -2)}`;
            closed = true;
          } else {
            formula += `\n${next}`;
          }
        }
        const key = `f-${output.length}`;
        output.push(
          formula.trim() ? (
            <Formula key={key} formula={formula.trim()} display />
          ) : null
        );
        continue;
      }

      if (trimmed.startsWith('- ')) {
        const items: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('- ')) {
          items.push(lines[i].trim().slice(2));
          i += 1;
        }
        const key = `ul-${output.length}`;
        output.push(
          <ul key={key} className="list-disc pl-5 space-y-1.5 marker:text-swiss-red">
            {items.map((item, index) => (
              <li key={`${key}-${index}`}>{renderInline(item, `${key}-${index}`)}</li>
            ))}
          </ul>
        );
        continue;
      }

      if (trimmed.startsWith('> ')) {
        const notes: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          notes.push(lines[i].trim().slice(2));
          i += 1;
        }
        const key = `note-${output.length}`;
        output.push(
          <div
            key={key}
            className="border-l-4 border-amber-400 bg-amber-50 px-3 py-2 text-[13px] leading-6 text-zinc-700 dark:border-amber-500 dark:bg-amber-950/30 dark:text-zinc-300"
          >
            {renderInline(notes.join('\n'), key)}
          </div>
        );
        continue;
      }

      const paragraph: string[] = [];
      while (i < lines.length) {
        const current = lines[i];
        const currentTrimmed = current.trim();
        if (
          !currentTrimmed ||
          currentTrimmed.startsWith('$$') ||
          currentTrimmed.startsWith('- ') ||
          currentTrimmed.startsWith('> ')
        ) {
          break;
        }
        paragraph.push(current);
        i += 1;
      }
      const key = `p-${output.length}`;
      output.push(
        <p key={key} className="whitespace-pre-line">
          {renderInline(paragraph.join('\n'), key)}
        </p>
      );
    }

    return output;
  }, [text]);

  return (
    <div
      className={`recite-math text-[15px] leading-7 text-zinc-800 dark:text-zinc-200 space-y-3 ${className}`}
    >
      {nodes}
    </div>
  );
};
