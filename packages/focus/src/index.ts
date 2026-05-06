export interface Controller {
  enable(): void;
  disable(): void;
  toggle(force?: boolean): void;
  destroy(): void;
  readonly enabled: boolean;
}

export interface ReadingRulerOptions {
  height?: number;
  color?: string;
  maskColor?: string;
  className?: string;
  initialTop?: number;
}

export interface ReaderModeOptions {
  source?: Element;
  title?: string;
  className?: string;
  maxWidth?: number;
}

function requireDocument(): Document {
  if (typeof document === 'undefined' || !document.body) {
    throw new Error('ADHD Access focus tools require a browser document.');
  }

  return document;
}

function createToggleController(enable: () => void, disable: () => void, isEnabled: () => boolean): Controller {
  const controller: Controller = {
    get enabled() {
      return isEnabled();
    },
    enable,
    disable,
    toggle(force?: boolean) {
      const next = typeof force === 'boolean' ? force : !isEnabled();
      if (next) enable();
      else disable();
    },
    destroy() {
      disable();
    }
  };

  return controller;
}

export function createReadingRuler(options: ReadingRulerOptions = {}): Controller {
  const doc = requireDocument();
  const win = doc.defaultView ?? window;
  const height = options.height ?? 44;
  const color = options.color ?? 'rgba(255, 230, 128, 0.38)';
  const maskColor = options.maskColor ?? 'rgba(15, 23, 42, 0.08)';
  let element: HTMLDivElement | null = null;
  let top = options.initialTop ?? Math.round(win.innerHeight * 0.38);

  const update = () => {
    if (!element) return;
    element.style.top = `${Math.max(0, top - height / 2)}px`;
  };

  const onPointerMove = (event: PointerEvent) => {
    top = event.clientY;
    update();
  };

  return createToggleController(
    () => {
      if (element) return;

      element = doc.createElement('div');
      element.className = options.className ?? 'adhd-access-reading-ruler';
      element.setAttribute('data-adhd-access-root', 'reading-ruler');
      Object.assign(element.style, {
        position: 'fixed',
        left: '0',
        right: '0',
        height: `${height}px`,
        background: color,
        boxShadow: `0 0 0 9999px ${maskColor}`,
        pointerEvents: 'none',
        zIndex: '2147483647',
        transition: 'top 80ms ease-out'
      });

      doc.body.appendChild(element);
      win.addEventListener('pointermove', onPointerMove, { passive: true });
      update();
    },
    () => {
      win.removeEventListener('pointermove', onPointerMove);
      element?.remove();
      element = null;
    },
    () => element !== null
  );
}

function findReaderSource(doc: Document, preferred?: Element): Element {
  return preferred ?? doc.querySelector('article, main, [role="main"]') ?? doc.body;
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function createReaderMode(options: ReaderModeOptions = {}): Controller {
  const doc = requireDocument();
  const win = doc.defaultView ?? window;
  let overlay: HTMLDivElement | null = null;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      controller.disable();
    }
  };

  const controller = createToggleController(
    () => {
      if (overlay) return;

      const source = findReaderSource(doc, options.source);
      const title = options.title ?? doc.title ?? 'Reader Mode';
      const text = normalizeText(source.textContent ?? '');

      overlay = doc.createElement('div');
      overlay.className = options.className ?? 'adhd-access-reader-mode';
      overlay.setAttribute('data-adhd-access-root', 'reader-mode');
      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483646',
        overflow: 'auto',
        background: '#fffdf7',
        color: '#1f2937',
        fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        lineHeight: '1.75',
        padding: '32px'
      });

      const shell = doc.createElement('div');
      Object.assign(shell.style, {
        maxWidth: `${options.maxWidth ?? 760}px`,
        margin: '0 auto'
      });

      const closeButton = doc.createElement('button');
      closeButton.type = 'button';
      closeButton.textContent = 'Close';
      closeButton.addEventListener('click', () => controller.disable());
      Object.assign(closeButton.style, {
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        background: '#ffffff',
        color: '#0f172a',
        padding: '8px 12px',
        cursor: 'pointer',
        marginBottom: '20px'
      });

      const heading = doc.createElement('h1');
      heading.textContent = title;
      Object.assign(heading.style, {
        fontSize: '28px',
        lineHeight: '1.25',
        margin: '0 0 20px'
      });

      const body = doc.createElement('p');
      body.textContent = text || 'No readable text found on this page.';
      Object.assign(body.style, {
        fontSize: '20px',
        margin: '0',
        whiteSpace: 'pre-wrap'
      });

      shell.append(closeButton, heading, body);
      overlay.appendChild(shell);
      doc.body.appendChild(overlay);
      win.addEventListener('keydown', onKeyDown);
    },
    () => {
      win.removeEventListener('keydown', onKeyDown);
      overlay?.remove();
      overlay = null;
    },
    () => overlay !== null
  );

  return controller;
}
