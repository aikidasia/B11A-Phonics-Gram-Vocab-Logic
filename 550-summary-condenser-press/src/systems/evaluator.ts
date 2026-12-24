import { CandidateClause, GaugeEvaluation, PassageLevel } from '../types';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function evaluateSummaryGauge(
  level: PassageLevel,
  selectedIds: string[]
): GaugeEvaluation {
  const selectedClauses: CandidateClause[] = selectedIds
    .map((id) => level.clauses.find((c) => c.id === id))
    .filter((c): c is CandidateClause => Boolean(c));

  const selectedCount = selectedClauses.length;
  const coreCount = selectedClauses.filter((c) => c.category === 'core').length;
  const opinionCount = selectedClauses.filter((c) => c.category === 'opinion').length;
  const triviaCount = selectedClauses.filter((c) => c.category === 'trivia').length;

  const wordCount = selectedClauses.reduce((acc, c) => acc + countWords(c.text), 0);

  // Completeness: each core objective beat is ~33.3%
  const completeness = Math.round((coreCount / 3) * 100);

  // Conciseness: starts at 100%, penalized by trivia, opinions, or exceeding target words
  let conciseness = 100;
  conciseness -= triviaCount * 28;
  conciseness -= opinionCount * 36;
  if (wordCount > level.targetMaxWords) {
    conciseness -= Math.min(30, (wordCount - level.targetMaxWords) * 3);
  }
  conciseness = Math.max(10, Math.min(100, Math.round(conciseness)));

  const inGreenZone =
    selectedCount === 3 &&
    coreCount === 3 &&
    opinionCount === 0 &&
    triviaCount === 0;

  // Needle angle (-55 deg = far left Incomplete, 0 deg = dead center Green, +55 deg = far right Biased/Wordy)
  let needleAngleDeg = 0;
  let beamTiltDeg = 0;

  if (inGreenZone) {
    needleAngleDeg = 0;
    beamTiltDeg = 0;
  } else if (opinionCount > 0) {
    // Biased pushes needle strongly into right red/amber zone
    needleAngleDeg = Math.min(54, 34 + opinionCount * 10 + triviaCount * 4);
    beamTiltDeg = 13;
  } else if (triviaCount > 0) {
    // Trivia pushes needle right into amber "Wasted Space" zone
    needleAngleDeg = Math.min(44, 24 + triviaCount * 10 - (3 - selectedCount) * 6);
    beamTiltDeg = 9;
  } else {
    // Missing core beats -> needle sits left in amber "Incomplete" zone
    const missing = 3 - coreCount; // 1, 2, or 3
    needleAngleDeg = -Math.min(54, missing * 18);
    beamTiltDeg = -Math.min(14, missing * 4.5);
  }

  let statusTone: GaugeEvaluation['statusTone'] = 'neutral';
  let statusLabel = 'Ready to Condense';
  let hintText = 'Toggle 3 key points (Who/Wanted, But, So/Then) into the slots.';

  if (inGreenZone) {
    statusTone = 'green';
    statusLabel = 'Objective & Complete!';
    hintText = 'Precision balance achieved — locking heavy steel gears!';
  } else if (opinionCount > 0) {
    statusTone = 'bias';
    statusLabel = 'Bias Flagged • Ink Draining!';
    const firstOpinion = selectedClauses.find((c) => c.category === 'opinion');
    hintText = firstOpinion
      ? firstOpinion.feedbackHint
      : 'Remove personal opinion clauses to stop Editorial Ink drain!';
  } else if (triviaCount > 0) {
    statusTone = 'amber';
    statusLabel = 'Minor Trivia • Too Cluttered';
    const firstTrivia = selectedClauses.find((c) => c.category === 'trivia');
    hintText = firstTrivia
      ? firstTrivia.feedbackHint
      : 'Swap minor background details for a main story event.';
  } else if (selectedCount > 0) {
    statusTone = 'amber';
    const remaining = 3 - coreCount;
    statusLabel = `Incomplete (${coreCount}/3 Key Points)`;
    hintText =
      remaining === 1
        ? 'Great start! Add 1 more core story event to reach the green zone.'
        : `Good choice! Add ${remaining} more core story events (Who/Wanted, But, So/Then).`;
  }

  return {
    selectedCount,
    coreCount,
    opinionCount,
    triviaCount,
    wordCount,
    targetMaxWords: level.targetMaxWords,
    completeness,
    conciseness,
    needleAngleDeg,
    beamTiltDeg,
    inGreenZone,
    statusTone,
    statusLabel,
    hintText,
  };
}

/** Order the 3 core clauses naturally: who_wanted -> but -> so_then */
export function formatOrderedSummary(level: PassageLevel, selectedIds: string[]): string {
  const beatOrder: Record<string, number> = {
    who_wanted: 0,
    but: 1,
    so_then: 2,
  };
  const clauses = selectedIds
    .map((id) => level.clauses.find((c) => c.id === id))
    .filter((c): c is CandidateClause => Boolean(c));

  clauses.sort((a, b) => {
    const oa = a.beat ? beatOrder[a.beat] : 9;
    const ob = b.beat ? beatOrder[b.beat] : 9;
    return oa - ob;
  });

  return clauses.map((c) => c.text).join(' ');
}
