import React, { useState } from 'react';
import { ReciteHome } from './ReciteHome.js';
import { ReciteSession } from './ReciteSession.js';

type ReciteRoute =
  | { kind: 'home' }
  | { kind: 'session'; subjectId: string; chapterId: string };

interface ReciteViewProps {
  onBack: () => void;
}

/**
 * Lazy-loaded entry point for the 知识点背诵 module.
 *
 * Keeping the whole feature behind a dynamic import means KaTeX, the answer
 * renderer and the recitation views are only downloaded when a signed-in user
 * actually opens the entry.
 */
export const ReciteView: React.FC<ReciteViewProps> = ({ onBack }) => {
  const [route, setRoute] = useState<ReciteRoute>({ kind: 'home' });

  if (route.kind === 'session') {
    return (
      <ReciteSession
        key={`${route.subjectId}:${route.chapterId}`}
        subjectId={route.subjectId}
        chapterId={route.chapterId}
        onExit={() => setRoute({ kind: 'home' })}
      />
    );
  }

  return (
    <ReciteHome
      onBack={onBack}
      onStartChapter={(subjectId, chapterId) =>
        setRoute({ kind: 'session', subjectId, chapterId })
      }
    />
  );
};

export default ReciteView;
