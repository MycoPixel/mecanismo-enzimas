import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { usePlayback } from './engine/usePlayback';
import { useTheme } from './engine/useTheme';
import { useLanguage } from './engine/useLanguage';
import { ENZYMES, ENZYMES_BY_KEY, DEFAULT_KEY } from './enzymes';
import { Notes } from './components/Notes';
import { StepList } from './components/StepList';
import { PlaybackControls } from './components/PlaybackControls';
import { ThemeToggle } from './components/ThemeToggle';
import { LanguageToggle } from './components/LanguageToggle';
import { Home } from './components/Home';
import { BookScheme } from './components/BookScheme';
import { ConceptQuiz } from './components/ConceptQuiz';
import { Stage } from './components/Stage';
import { ShareActions } from './components/ShareActions';
import { parseRoute, routeHash, type ViewMode } from './engine/route';
import { Icon } from './components/icons';
import { restingT } from './engine/timeline';
import { CATEGORIES, CATEGORY_NAMES, tr } from './i18n/strings';

type Screen = 'home' | 'sim';

const readRoute = () => parseRoute(window.location.hash, (key) => key in ENZYMES_BY_KEY);

export default function App() {
  // Si se llegó con el enlace de una reacción, se abre directo en ella.
  const [initial] = useState(readRoute);
  const [screen, setScreen] = useState<Screen>(initial ? 'sim' : 'home');
  const [activeKey, setActiveKey] = useState(initial?.key ?? DEFAULT_KEY);
  const [exportDone, setExportDone] = useState(false);
  const [gifProgress, setGifProgress] = useState<number | null>(null);
  // El modo de vista sobrevive al cambio de reacción
  const [viewMode, setViewMode] = useState<ViewMode>(initial?.mode ?? 'anim');
  const active = ENZYMES_BY_KEY[activeKey];
  const { t, playing, play, stop, reset, seek, tweenTo, rate, setRate } = usePlayback(active.speed);
  const { choice: themeChoice, cycle: cycleTheme } = useTheme();
  const { lang, toggle: toggleLang } = useLanguage();

  function switchTo(key: string) {
    if (key === activeKey) return;
    stop();
    reset();
    setActiveKey(key);
  }

  function selectFromHome(key: string) {
    switchTo(key);
    setScreen('sim');
  }

  function goHome() {
    stop();
    reset();
    setScreen('home');
    window.scrollTo({ top: 0 });
  }

  // El URL acompaña a lo que se ve. Entrar o salir de una reacción queda en el
  // historial; cambiar de reacción o de vista sólo reemplaza la dirección.
  useEffect(() => {
    const hash = screen === 'sim' ? routeHash({ key: activeKey, mode: viewMode }) : '';
    if (hash === window.location.hash) return;
    const url = window.location.pathname + window.location.search + hash;
    const enteringOrLeaving = !hash || !window.location.hash;
    window.history[enteringOrLeaving ? 'pushState' : 'replaceState'](null, '', url);
  }, [screen, activeKey, viewMode]);

  // Botones atrás y adelante del navegador, o un enlace pegado en la misma pestaña.
  useEffect(() => {
    function follow() {
      const route = readRoute();
      stop();
      reset();
      if (route) {
        setActiveKey(route.key);
        setViewMode(route.mode);
        setScreen('sim');
      } else {
        setScreen('home');
      }
    }
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, [stop, reset]);

  // Cada reacción se abre desde arriba. Es un layout effect para que corra
  // antes de que la lista de pasos lea la posición de scroll.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen, activeKey]);

  useEffect(() => {
    document.title = tr('appName', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Índice del paso activo: el último cuyo t ya se alcanzó.
  const stepIndex = active.steps.reduce((acc, s, i) => (t >= s.t - 0.001 ? i : acc), 0);

  // useCallback para que el listener de teclado no se re-suscriba en cada
  // frame: `t` cambia ~60 veces por segundo durante la reproducción.
  const stepBy = useCallback(
    (dir: -1 | 1) => {
      const next = Math.min(active.steps.length - 1, Math.max(0, stepIndex + dir));
      if (next !== stepIndex) tweenTo(next === 0 ? 0 : restingT(active.steps, next));
    },
    [active.steps, stepIndex, tweenTo],
  );

  // Scrollear la lista de pasos mueve la reacción. `tweenTo` ya corta la
  // reproducción, así que el scroll le saca el control al botón de play.
  const seekStep = useCallback(
    (index: number) => {
      if (active.steps[index]) tweenTo(index === 0 ? 0 : restingT(active.steps, index));
    },
    [active.steps, tweenTo],
  );

  // Atajos de teclado para presentar sin ratón. Se ignoran cuando el foco está
  // en un campo o botón, para no secuestrar la navegación por tabulador ni
  // teclear sobre un botón que ya responde a Enter/Espacio.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = document.activeElement;
      if (el && el !== document.body) {
        const tag = el.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el as HTMLElement).isContentEditable) {
          return;
        }
        if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      }
      // En modo esquema no hay animación que controlar: los atajos quedan
      // muertos ahí (viewMode llega como dependencia del efecto).
      if (viewMode !== 'anim') return;
      if (e.key === ' ') {
        e.preventDefault();
        if (playing) stop();
        else play();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing, play, stop, stepBy, viewMode]);

  const handleExportSvg = useCallback(async () => {
    const { downloadStepSvg } = await import('./engine/exportFigure');
    downloadStepSvg(active, t, `enzima-${active.key}-paso${stepIndex + 1}.svg`);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2200);
  }, [active, t, stepIndex]);

  const handleExportGif = useCallback(async () => {
    setGifProgress(0);
    try {
      const { downloadGif } = await import('./engine/exportFigure');
      await downloadGif(active, lang, `enzima-${active.key}.gif`, setGifProgress);
    } catch (error) {
      console.error(error);
      window.alert(tr('exportGifFailed', lang));
    } finally {
      setGifProgress(null);
    }
  }, [active, lang]);

  const ordered = CATEGORIES.flatMap((cat) => ENZYMES.filter((r) => r.category === cat));
  const activeIndexInList = ordered.findIndex((r) => r.key === activeKey);
  const neighbour = (dir: -1 | 1) => ordered[(activeIndexInList + dir + ordered.length) % ordered.length].key;
  const badge = active.badge?.(t);

  return (
    <div className="wrap">
      <header className="top-row">
        {screen === 'home' ? (
          <p className="app-name">{tr('appName', lang)}</p>
        ) : (
          <button className="back-btn" onClick={goHome}>
            <Icon name="left" />
            {tr('backButton', lang)}
          </button>
        )}
        <div className="top-toggles">
          <LanguageToggle lang={lang} onToggle={toggleLang} />
          <ThemeToggle choice={themeChoice} onCycle={cycleTheme} lang={lang} />
        </div>
      </header>

      {screen === 'home' ? (
        <Home reactions={ENZYMES} onSelect={selectFromHome} lang={lang} />
      ) : (
        <>
          <h1 dangerouslySetInnerHTML={{ __html: active.title[lang] }} />
          <p className="equation" dangerouslySetInnerHTML={{ __html: active.equation[lang] }} />
          <ShareActions key={activeKey} lang={lang} />

          <div className="toolbar">
            <div className="mode-toggle" role="group" aria-label={tr('modeToggleTitle', lang)}>
              {(['anim', 'scheme', 'quiz'] as const).map((mode) => (
                <button key={mode} className="mode-btn" aria-pressed={viewMode === mode} onClick={() => setViewMode(mode)}>
                  {tr(mode === 'anim' ? 'modeAnim' : mode === 'scheme' ? 'modeScheme' : 'modeQuiz', lang)}
                </button>
              ))}
            </div>

            <div className="picker">
              <button className="chip-btn" onClick={() => switchTo(neighbour(-1))} aria-label={tr('prevReaction', lang)} title={tr('prevReaction', lang)}>
                <Icon name="left" />
              </button>
              <select value={activeKey} onChange={(e) => switchTo(e.target.value)} aria-label={tr('pickReaction', lang)}>
                {CATEGORIES.filter((cat) => ENZYMES.some((r) => r.category === cat)).map((cat) => (
                  <optgroup key={cat} label={CATEGORY_NAMES[cat][lang]}>
                    {ENZYMES.filter((r) => r.category === cat).map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.tabLabel[lang]}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button className="chip-btn" onClick={() => switchTo(neighbour(1))} aria-label={tr('nextReaction', lang)} title={tr('nextReaction', lang)}>
                <Icon name="right" />
              </button>
            </div>
          </div>

          {viewMode === 'scheme' ? (
            <BookScheme reaction={active} lang={lang} />
          ) : viewMode === 'quiz' ? (
            <ConceptQuiz key={activeKey} reaction={active} lang={lang} />
          ) : (
            <div className="player">
              <Stage reaction={active} t={t} stepIndex={stepIndex} lang={lang}>
                <PlaybackControls
                  t={t}
                  playing={playing}
                  onPlayPause={() => (playing ? stop() : play())}
                  onReset={reset}
                  onSeek={seek}
                  onStep={stepBy}
                  canStepBack={stepIndex > 0}
                  canStepFwd={stepIndex < active.steps.length - 1}
                  rate={rate}
                  onRateChange={setRate}
                  onExportSvg={handleExportSvg}
                  exportDone={exportDone}
                  onExportGif={handleExportGif}
                  gifProgress={gifProgress}
                  lang={lang}
                />
              </Stage>
              <StepList
                key={activeKey}
                steps={active.steps}
                activeIndex={stepIndex}
                playing={playing}
                onSeekStep={seekStep}
                badge={badge}
                lang={lang}
              />
            </div>
          )}
          <Notes reaction={active} lang={lang} />
        </>
      )}
    </div>
  );
}
