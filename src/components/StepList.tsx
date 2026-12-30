import { useEffect, useRef } from 'react';
import type { ReactionStep, Lang, LocalizedText } from '../engine/types';
import { tr } from '../i18n/strings';

interface StepListProps {
  steps: ReactionStep[];
  /** Índice del paso activo, derivado de la coordenada de reacción `t`. */
  activeIndex: number;
  playing: boolean;
  /** Se llama con el índice cuando el usuario scrollea hasta otro paso. */
  onSeekStep: (index: number) => void;
  badge?: { text: LocalizedText; visible: boolean };
  lang: Lang;
}

/** Margen entre el bloque de la figura (sticky) y el primer paso. */
const STAGE_GAP = 12;
/** Cuánto tiempo se ignoran los scrolls que hacemos nosotros, en ms. */
const SELF_SCROLL_GUARD_MS = 800;
/**
 * Tolerancia para considerar que la página está al final. El último paso nunca
 * puede subir hasta la línea de lectura —el documento se acaba justo debajo—,
 * así que al final de la lista el paso activo sólo se puede reconocer por
 * "estamos en el fondo". Con una tolerancia de un par de píxeles no alcanzaba:
 * la reproducción deja la página a unos 15px del fondo.
 */
const BOTTOM_TOLERANCE_PX = 48;

/**
 * Y —en coordenadas de la ventana— de la línea de lectura: el paso activo es el
 * último cuyo borde superior la cruzó.
 *
 * En pantallas angostas la figura queda fija arriba y la línea va justo debajo,
 * medida desde su posición *fijada* (`top` del CSS más su alto) y no desde el
 * rect actual. En escritorio la figura va al costado y la línea es la altura en
 * que arranca la lista con la página arriba de todo.
 */
function readLine(list: HTMLElement | null): number {
  const stage = document.getElementById('stage');
  if (!stage || !list) return STAGE_GAP;
  const listRect = list.getBoundingClientRect();
  if (stage.getBoundingClientRect().right <= listRect.left) {
    return Math.min(listRect.top + window.scrollY + STAGE_GAP, window.innerHeight * 0.5);
  }
  return (parseFloat(getComputedStyle(stage).top) || 0) + stage.offsetHeight + STAGE_GAP;
}

/**
 * Lista numerada de pasos, al estilo de un libro: todos los pasos están a la
 * vista, uno debajo del otro, y se avanza scrolleando hacia abajo.
 *
 * La sincronización va en los dos sentidos:
 *  - Scrollear mueve la reacción.
 *  - Reproducir mueve la lista.
 *
 * Para que eso no se dispare en bucle, los scrolls que hacemos nosotros abren
 * una ventana durante la cual el listener se hace el loco; si no, el autoscroll
 * se leería como un gesto del usuario y el seek resultante movería la lista
 * otra vez.
 */
export function StepList({ steps, activeIndex, playing, onSeekStep, badge, lang }: StepListProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const activeRef = useRef(activeIndex);
  activeRef.current = activeIndex;
  const seekRef = useRef(onSeekStep);
  seekRef.current = onSeekStep;
  const ignoreUntilRef = useRef(0);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  /**
   * Paso pedido por el usuario y todavía en camino. Mientras la animación llega
   * no se mueve la página por los pasos intermedios; y si el pedido vino de un
   * scroll, tampoco al llegar, porque pelearía con el dedo.
   */
  const pendingRef = useRef<{ index: number; byScroll: boolean } | null>(null);
  const firstRunRef = useRef(true);

  // Scrollear -> la reacción sigue al paso. Se recalcula en un rAF porque
  // `scroll` dispara mucho más rápido que los paints.
  useEffect(() => {
    /**
     * Qué paso corresponde a la posición de scroll actual. Va en un listener de
     * scroll y no en un IntersectionObserver a propósito: el observer sólo
     * dispara cuando un elemento CRUZA el borde de la banda, y al final del
     * documento —donde el último paso ya no puede subir más— no cruza nada. La
     * regla "al llegar al fondo, el último paso gana" se quedaría sin ejecutarse
     * nunca y la página se trabaría en el anteúltimo.
     */
    const activeForScroll = () => {
      const doc = document.documentElement;
      const atBottom =
        window.scrollY > 4 &&
        window.scrollY + window.innerHeight >= doc.scrollHeight - BOTTOM_TOLERANCE_PX;
      if (atBottom) return steps.length - 1;
      const line = readLine(listRef.current);
      const items = listRef.current?.querySelectorAll<HTMLElement>('[data-step]');
      if (!items) return 0;
      // El activo es el último cuyo borde superior ya pasó la línea de lectura.
      let found = 0;
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= line) found = i;
      });
      return found;
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      if (performance.now() < ignoreUntilRef.current) return;
      // Mientras se reproduce manda la animación, no el scroll: el scroll lo
      // mueve el autoscroll de más abajo, y dejar que también dispare seeks
      // cortaría la reproducción a mitad de camino.
      if (playingRef.current) return;
      const target = activeForScroll();
      if (target !== activeRef.current) {
        pendingRef.current = { index: target, byScroll: true };
        seekRef.current(target);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // Depende de `steps`: al cambiar de mecanismo React reemplaza los <li>
    // (la key es la etiqueta del paso) y la lista deja de ser la misma.
  }, [steps]);

  // El paso activo cambia -> la lista lo trae a la banda de lectura. Corre con
  // Reproducir (para poder leer siguiendo), con el teclado y con los clicks.
  //
  // NO se condiciona a `playing`: en la reproducción `playing` pasa a false en
  // el mismo commit en que `t` llega a 1, así que el paso final nunca llegaba
  // a la banda. La página se quedaba mostrando un paso intermedio y el
  // listener de scroll, al ver que la posición no correspondía al último paso,
  // rebobinaba la reacción al medio.
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    const pending = pendingRef.current;
    if (pending && !playingRef.current) {
      if (pending.index !== activeIndex) return;
      pendingRef.current = null;
      if (pending.byScroll) return;
    }
    const el = listRef.current?.querySelector<HTMLElement>(`[data-step="${activeIndex}"]`);
    if (!el) return;
    const line = readLine(listRef.current);
    const viewBottom = window.innerHeight - STAGE_GAP * 2;
    const rect = el.getBoundingClientRect();
    // "¿Está a la vista?" hay que preguntarlo contra la BANDA de lectura, no
    // contra la ventana: arriba del todo el paso puede estar dentro del viewport
    // y aun así quedar tapado por la figura fija.
    if (rect.top >= line && rect.bottom <= viewBottom) return;
    ignoreUntilRef.current = performance.now() + SELF_SCROLL_GUARD_MS;
    window.scrollTo({ top: window.scrollY + rect.top - line, behavior: 'smooth' });
  }, [activeIndex]);

  return (
    <section className="steps-section">
      <h2 className="section-title">{tr('stepsTitle', lang)}</h2>
      <p className="section-hint">{tr('stepsHint', lang)}</p>
      <ol className="step-list" ref={listRef}>
        {steps.map((s, i) => {
          const state = i === activeIndex ? ' active' : i < activeIndex ? ' done' : '';
          return (
            <li key={s.label.en} className={`step-item${state}`} data-step={i}>
              <button
                className="step-entry"
                onClick={() => {
                  // Un click viene precedido del scroll que lo hizo visible, y ese
                  // scroll ya pidió un seek: sin este resguardo, el paso al que
                  // se hizo click se pisa con el de la posición de scroll.
                  ignoreUntilRef.current = performance.now() + SELF_SCROLL_GUARD_MS;
                  pendingRef.current = i === activeRef.current ? null : { index: i, byScroll: false };
                  onSeekStep(i);
                }}
                aria-current={i === activeIndex ? 'step' : undefined}
              >
                <span className="step-num">{i + 1}</span>
                <span className="step-body">
                  <span className="step-head">{s.label[lang]}</span>
                  <span className="step-desc">{s.desc[lang]}</span>
                </span>
              </button>
              {badge && i === activeIndex && (
                <span className={`badge step-badge${badge.visible ? ' show' : ''}`}>{badge.text[lang]}</span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
