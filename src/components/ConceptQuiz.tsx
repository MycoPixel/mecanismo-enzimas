import { useState } from 'react';
import type { ReactionModule, Lang } from '../engine/types';
import { tr } from '../i18n/strings';

interface ConceptQuizProps {
  reaction: ReactionModule;
  lang: Lang;
}

export function ConceptQuiz({ reaction, lang }: ConceptQuizProps) {
  const questions = reaction.quiz ?? [];
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  function handleSelect(qIdx: number, optIdx: number) {
    if (selectedAnswers[qIdx] !== undefined) return; // already answered
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  }

  function handleReset() {
    setSelectedAnswers({});
  }

  if (questions.length === 0) {
    return (
      <div className="panel quiz-panel">
        <h2 className="quiz-title">{tr('quizTitle', lang)}</h2>
        <p className="summary">
          {lang === 'es'
            ? 'Los desafíos conceptuales para esta reacción se encuentran en elaboración.'
            : 'Conceptual questions for this mechanism are in progress.'}
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((acc, q, idx) => {
    const sel = selectedAnswers[idx];
    return sel !== undefined && q.options[sel]?.correct ? acc + 1 : acc;
  }, 0);

  return (
    <div className="panel quiz-panel">
      <div className="quiz-header">
        <div>
          <h2 className="quiz-title">{tr('quizTitle', lang)}</h2>
          <p className="quiz-hint">{tr('quizHint', lang)}</p>
        </div>
        {answeredCount > 0 && (
          <div className="quiz-score-badge">
            {tr('quizScore', lang)} {correctCount} / {questions.length}
            {answeredCount === questions.length && (
              <button className="quiz-reset-btn" onClick={handleReset}>
                {tr('quizReset', lang)}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="quiz-list">
        {questions.map((q, qIdx) => {
          const selected = selectedAnswers[qIdx];
          const hasAnswered = selected !== undefined;
          const isCorrect = hasAnswered && q.options[selected]?.correct;

          return (
            <div key={qIdx} className={`quiz-card ${hasAnswered ? (isCorrect ? 'card-correct' : 'card-incorrect') : ''}`}>
              <p className="quiz-q-num">
                {lang === 'es' ? `Pregunta ${qIdx + 1} de ${questions.length}` : `Question ${qIdx + 1} of ${questions.length}`}
              </p>
              <h3 className="quiz-q-text">{q.question[lang]}</h3>

              <div className="quiz-options">
                {q.options.map((opt, optIdx) => {
                  let optClass = 'quiz-opt-btn';
                  if (hasAnswered) {
                    if (opt.correct) optClass += ' opt-correct';
                    else if (selected === optIdx) optClass += ' opt-wrong';
                    else optClass += ' opt-dimmed';
                  }

                  return (
                    <button
                      key={optIdx}
                      className={optClass}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={hasAnswered}
                    >
                      <span className="opt-letter">{String.fromCharCode(65 + optIdx)}</span>
                      <span className="opt-text">{opt.text[lang]}</span>
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div className={`quiz-feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}>
                  <p className="feedback-status">
                    {isCorrect ? tr('quizCorrect', lang) : tr('quizIncorrect', lang)}
                  </p>
                  <p className="feedback-explanation">
                    <b>{lang === 'es' ? 'Fundamento: ' : 'Rationale: '}</b>
                    {q.explanation[lang]}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
