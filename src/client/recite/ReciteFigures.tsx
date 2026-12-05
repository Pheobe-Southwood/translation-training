import React from 'react';
import type { ReciteFigure } from '../../shared/recite.js';

/**
 * Illustrations shown with a revealed answer.
 *
 * The image itself is a static asset from `public/recite/`; captions are plain
 * text from the server-side content map. Clicking the image opens the original
 * asset in a new tab, which is useful on a phone where a structure diagram is
 * wider than the card.
 */
export const ReciteFigures: React.FC<{ figures?: ReciteFigure[] }> = ({ figures }) => {
  if (!figures?.length) return null;

  return (
    <div className="mt-4 space-y-3" data-recite-figures>
      {figures.map((figure, index) => (
        <figure
          key={`${figure.src}-${index}`}
          data-recite-figure={figure.src}
          className="border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-950/40"
        >
          <a
            href={figure.src}
            target="_blank"
            rel="noreferrer"
            className="block cursor-zoom-in"
            title="查看原图"
          >
            <img
              src={figure.src}
              alt={figure.alt}
              loading="lazy"
              decoding="async"
              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full object-contain"
            />
          </a>
          {figure.caption && (
            <figcaption className="mt-1.5 text-center font-mono text-[10px] leading-4 text-zinc-500 dark:text-zinc-400">
              {figure.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
};
