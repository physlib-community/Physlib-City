// Both the SVG plan and WebGL canvas share pan, pinch and click suppression.
export function installPointerControls(changeZoom, target, move, orbit = null) {
  const pointers = new Map();
  let dragged = false,
    origin = null,
    previousDistance = 0;
  target.style.touchAction = 'none';
  const distance = () => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  target.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && !(orbit && e.button === 2)) return;
    if (!pointers.size) {
      dragged = false;
      origin = { x: e.clientX, y: e.clientY };
    }
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      rotate: !!orbit && (e.button === 2 || e.shiftKey),
    });
    if (pointers.size === 2) {
      dragged = true;
      previousDistance = distance();
      for (const id of pointers.keys())
        try {
          target.setPointerCapture(id);
        } catch {}
    }
  });
  target.addEventListener('pointermove', (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const dx = e.clientX - old.x,
      dy = e.clientY - old.y;
    pointers.set(e.pointerId, { ...old, x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      const next = distance();
      if (previousDistance > 0 && next > 0) {
        const [a,b] = pointers.values();
        changeZoom(next / previousDistance, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      previousDistance = next;
      return;
    }
    if (!dragged && origin && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < 5) return;
    if (!dragged) {
      dragged = true;
      try {
        target.setPointerCapture(e.pointerId);
      } catch {}
      target.style.cursor = 'grabbing';
    }
    if (old.rotate && orbit) orbit(dx, dy);
    else move(dx, dy);
  });
  const finish = (e) => {
    pointers.delete(e.pointerId);
    previousDistance = 0;
    if (!pointers.size) {
      origin = null;
      target.style.cursor = 'grab';
    }
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    target.addEventListener(event, finish);
  target.addEventListener(
    'click',
    (e) => {
      if (dragged) {
        dragged = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  if (orbit) target.addEventListener('contextmenu', (e) => e.preventDefault());
  target.style.cursor = 'grab';
}
