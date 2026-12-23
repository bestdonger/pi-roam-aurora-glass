const key = "bestdonger.aurora-glass.chatWidth";
const list = "[data-transcript-scroller]";

export function enableChatWidth(chinese: boolean) {
  const root = document.documentElement;
  const events = new AbortController();
  const { signal } = events;
  let saved = 0;
  function render(width: number) {
    if (width) root.style.setProperty("--aurora-chat-width", `${width}px`);
    else root.style.removeProperty("--aurora-chat-width");
  }
  function load() {
    try {
      const width = Number(localStorage.getItem(key));
      saved = Number.isSafeInteger(width) && width >= 640 ? width : 0;
      render(saved);
    } catch {
      // Storage may be disabled. Keep the current in-memory preference.
    }
  }
  function save(width: number) {
    saved = width;
    render(width);
    try {
      if (width) localStorage.setItem(key, String(width));
      else localStorage.removeItem(key);
    } catch {
      // Resizing still works for this page.
    }
  }
  load();
  window.addEventListener(
    "storage",
    (e) => {
      if (e.key === key || e.key === null) load();
    },
    { signal },
  );

  const panes = new Map<Element, { host: Element; remove: () => void }>();
  let cancelDrag: (() => void) | undefined;
  function add(scroller: Element) {
    const host = scroller.parentElement;
    if (!host || !scroller.isConnected || panes.has(scroller)) return;
    const handles: HTMLButtonElement[] = [];
    panes.set(scroller, {
      host,
      remove: () => {
        for (const handle of handles) {
          if (handle.hasAttribute("data-dragging")) cancelDrag?.();
          handle.remove();
        }
      },
    });
    const width = () =>
      scroller
        .querySelector(":scope > [data-selectable]")
        ?.getBoundingClientRect().width ?? 0;
    const clamp = (w: number, max: number) =>
      Math.round(Math.max(640, Math.min(max, w)));
    for (const side of ["left", "right"]) {
      const handle = document.createElement("button");
      handles.push(handle);
      handle.type = "button";
      handle.dataset.auroraResize = side;
      handle.setAttribute(
        "aria-label",
        chinese
          ? "聊天宽度，左右键调整，回车恢复默认"
          : "Chat width, use arrow keys to resize, Enter to reset",
      );
      const direction = side === "left" ? -1 : 1;
      // The handle sits outside the scroller so it stays put while reading.
      handle.onwheel = (e) => {
        if (e.ctrlKey || !e.deltaY) return;
        e.preventDefault();
        const unit =
          e.deltaMode === 1
            ? 16
            : e.deltaMode === 2
              ? scroller.clientHeight
              : 1;
        scroller.scrollTop += e.deltaY * unit;
      };
      handle.onkeydown = (e) => {
        if (e.key === "Escape") cancelDrag?.();
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          save(
            clamp(
              width() + direction * (e.key === "ArrowLeft" ? -16 : 16),
              host.clientWidth - 48,
            ),
          );
        }
      };
      handle.onclick = (e) => {
        if (e.detail === 0) save(0);
      };
      handle.ondblclick = () => save(0);
      handle.addEventListener("pointermove", (e) => {
        if (!cancelDrag && e.pointerType !== "touch")
          handle.style.setProperty("--grip-y", `${e.offsetY}px`);
      });
      handle.onpointerdown = (e) => {
        if (e.button !== 0 || !e.isPrimary || cancelDrag) return;
        const start = width();
        if (!start) return;
        const max = host.clientWidth - 48;
        handle.setPointerCapture(e.pointerId);
        handle.toggleAttribute("data-dragging", true);
        const opposite = handles.find((other) => other !== handle)!;
        opposite.toggleAttribute("data-mirrored", true);
        const align = (y: number) => {
          for (const grip of handles)
            grip.style.setProperty("--grip-y", `${y}px`);
        };
        align(e.offsetY);
        let y = e.offsetY,
          next = 0,
          frame = 0;
        cancelDrag = () => {
          cancelAnimationFrame(frame);
          handle.onpointermove =
            handle.onpointerup =
            handle.onlostpointercapture =
              null;
          handle.removeAttribute("data-dragging");
          opposite.removeAttribute("data-mirrored");
          if (handle.hasPointerCapture(e.pointerId))
            handle.releasePointerCapture(e.pointerId);
          cancelDrag = undefined;
          render(saved);
        };
        handle.onpointermove = (move) => {
          if (move.pointerId !== e.pointerId) return;
          y = move.offsetY;
          const delta = move.clientX - e.clientX;
          if (!next && Math.abs(delta) < 2) return;
          next = clamp(start + direction * 2 * delta, max);
          if (!frame)
            frame = requestAnimationFrame(() => {
              frame = 0;
              align(y);
              render(next);
            });
        };
        handle.onpointerup = (up) => {
          if (up.pointerId !== e.pointerId) return;
          if (next) save(next);
          cancelDrag?.();
        };
        handle.onlostpointercapture = cancelDrag;
      };
      host.append(handle);
    }
  }
  // Ignore streaming rows. Only search the outermost newly mounted subtrees.
  const observer = new MutationObserver((records) => {
    for (const [scroller, { host, remove }] of panes) {
      if (!scroller.isConnected || scroller.parentElement !== host) {
        remove();
        panes.delete(scroller);
      }
    }
    const added = new Set<Element>();
    for (const record of records) {
      if (!(record.target instanceof Element) || record.target.closest(list))
        continue;
      for (const node of record.addedNodes) {
        if (node instanceof Element && node.isConnected) added.add(node);
      }
    }
    for (const node of added) {
      if (node.parentElement && added.has(node.parentElement)) continue;
      if (node.matches(list)) add(node);
      else node.querySelectorAll(list).forEach(add);
    }
  });
  document.querySelectorAll(list).forEach(add);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    events.abort();
    for (const { remove } of panes.values()) remove();
    render(0);
  };
}
