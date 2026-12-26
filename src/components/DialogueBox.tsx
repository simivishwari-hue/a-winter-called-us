import React, { useEffect, useState } from 'react';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';
import { PixelPortrait } from './PixelPortrait';

export const DialogueBox: React.FC = () => {
  const { state, dialogue, advanceDialogue, pickDialogueChoice, closeDialogue } = useGame();
  const [shownCount, setShownCount] = useState(0);

  const line = dialogue ? dialogue.lines[dialogue.index] : null;
  const resolvedText =
    line?.callbackIf && state.flags[line.callbackIf.flag] ? line.callbackIf.altText : line?.text ?? '';
  const resolvedEmotion =
    line?.callbackIf && state.flags[line.callbackIf.flag]
      ? line.callbackIf.altEmotion ?? line.emotion
      : line?.emotion;

  const isLastLine = dialogue ? dialogue.index === dialogue.lines.length - 1 : false;
  const showChoices = Boolean(isLastLine && dialogue?.choices && dialogue.choices.length > 0 && shownCount >= resolvedText.length);

  useEffect(() => {
    setShownCount(0);
    if (!line) return;
    if (state.settings.textSpeed === 'fast' || state.settings.reducedMotion) {
      setShownCount(resolvedText.length);
      return;
    }
    const stepMs = state.settings.textSpeed === 'slow' ? 32 : 16;
    const id = window.setInterval(() => {
      setShownCount((c) => {
        if (c >= resolvedText.length) {
          clearInterval(id);
          return c;
        }
        if (c % 5 === 0) audioEngine.playSfx('type');
        return c + 1;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [line, resolvedText, state.settings.textSpeed, state.settings.reducedMotion]);

  if (!dialogue || !line) return null;

  const speakerLabel =
    line.speakerName ??
    (line.speaker === 'sansii'
      ? 'Sansii'
      : line.speaker === 'puru'
      ? 'Puru'
      : line.speaker === 'mr_fluff'
      ? state.mrFluff.name
      : line.speaker === 'narrator'
      ? 'Everfrost'
      : line.speaker);

  const onBoxClick = () => {
    if (shownCount < resolvedText.length) {
      setShownCount(resolvedText.length);
      return;
    }
    if (!showChoices) advanceDialogue();
  };

  return (
    <div className="dialogue-overlay">
      <div className="dialogue-box" onClick={onBoxClick}>
        {(line.speaker === 'sansii' || line.speaker === 'puru') && (
          <div className="dialogue-portrait">
            <PixelPortrait
              appearance={state.appearances[line.speaker]}
              emotion={resolvedEmotion ?? 'happy'}
              bgColor={line.speaker === 'sansii' ? '#511c27' : '#18382c'}
              size={66}
            />
          </div>
        )}
        <div className="dialogue-content">
          <div className="dialogue-speaker-row">
            <span className={`dialogue-speaker ${line.speaker}`}>{speakerLabel}</span>
            {resolvedEmotion && <span className="dialogue-emotion">{resolvedEmotion}</span>}
            <button
              className="btn btn-sm"
              style={{ marginLeft: 'auto', padding: '2px 8px', fontSize: '0.7rem' }}
              onClick={(e) => {
                e.stopPropagation();
                closeDialogue();
              }}
            >
              Skip
            </button>
          </div>
          <p className="dialogue-text">{resolvedText.slice(0, shownCount)}</p>

          {showChoices && dialogue.choices && (
            <div className="dialogue-choices" onClick={(e) => e.stopPropagation()}>
              {dialogue.choices.map((ch) => (
                <button
                  key={ch.id}
                  id={`choice-${ch.id}`}
                  className="btn choice-btn"
                  onClick={() => pickDialogueChoice(ch)}
                >
                  {ch.tone && <span className="choice-tone">{ch.tone}</span>}
                  <span>{ch.text}</span>
                </button>
              ))}
            </div>
          )}

          {!showChoices && shownCount >= resolvedText.length && (
            <div style={{ textAlign: 'right', fontSize: '0.74rem', color: 'var(--burgundy)', fontWeight: 800, marginTop: 4 }}>
              Tap / Click to continue ▸
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
