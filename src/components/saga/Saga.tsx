import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { SagaData, SagaStop } from '../../content';
import { useLang } from '../../lib/i18n';
import { reducedMotion, refreshSoon, scrollToTarget } from '../../lib/scroll';
import { useMobile, useSceneFont } from '../Scenes';
import Screen from './Screens';
import './saga.css';

// Bölüm haritası motoru: arka planda oyunun kendi haritası durur, kaydırdıkça savaşçı patikada yukarı yürür.
// Her bölümde haritanın üstüne o bölümün ekranı açılır ve kaydırmayla oynar; geri kaydırınca tersine döner.
// Ekranların hareketi CSS'tedir: motor yalnızca --q (bölüm ilerlemesi), --o (görünürlük) ve data-step yazar.

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (t: number) => t * t * (3 - 2 * t);

function timing(stops: SagaStop[]) {
  let cur = 0;
  const spans = stops.map((s, i) => {
    const start = cur + (i ? (s.walk ?? 45) : 0);
    cur = start + s.length;
    return { start, end: cur };
  });
  return { spans, total: cur };
}

// Patika: noktalar arasından geçen yumuşak eğri, uzunluğa göre örneklenir
function route(path: number[][]) {
  const pts: number[][] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const p0 = path[Math.max(0, i - 1)];
    const p1 = path[i];
    const p2 = path[i + 1];
    const p3 = path[Math.min(path.length - 1, i + 2)];
    for (let j = 0; j < 12; j++) {
      const t = j / 12;
      pts.push(
        [0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)),
      );
    }
  }
  pts.push(path[path.length - 1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const point = (len: number) => {
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= len) lo = mid;
      else hi = mid;
    }
    const k = clamp01((len - cum[lo]) / Math.max(0.001, cum[hi] - cum[lo]));
    return { x: lerp(pts[lo][0], pts[hi][0], k), y: lerp(pts[lo][1], pts[hi][1], k), dx: pts[hi][0] - pts[lo][0], index: lo };
  };
  // Haritada yukarı çıkıldıkça y azalır; verilen yüksekliğe ilk ulaşılan uzunluk
  const lengthAt = (y: number) => {
    const i = pts.findIndex((p) => p[1] <= y);
    return i < 0 ? cum[cum.length - 1] : cum[i];
  };
  return { pts, point, lengthAt };
}

export default function Saga({ data, font }: { data: SagaData; font?: string }) {
  const mobile = useMobile();
  useSceneFont(font);
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const walked = useRef<SVGPolylineElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const pets = useRef<(HTMLImageElement | null)[]>([]);
  const dim = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const screens = useRef<(HTMLDivElement | null)[]>([]);
  const flags = useRef<(HTMLDivElement | null)[]>([]);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [level, setLevel] = useState(0);
  const [armored, setArmored] = useState(false);

  const { spans, total } = useMemo(() => timing(data.stops), [data]);
  const road = useMemo(() => route(data.path), [data]);
  const marks = useMemo(() => data.stops.map((s) => road.lengthAt(s.at)), [data, road]);
  const armorAt = data.stops.findIndex((s) => s.kind === 'armor');
  const petsAt = data.stops.findIndex((s) => s.kind === 'pets');
  const levels = data.stops.length - 1;

  // Harita ekranı enine kaplar; telefonda patika okunsun diye ekrandan geniştir ve kamera yana da kayar
  const mapW = size ? (mobile ? size.w * 2 : Math.max(size.w, size.h * 0.9)) : 0;
  const k = mapW / data.map.width;
  const mapH = data.map.height * k;

  useEffect(() => {
    refreshSoon();
  }, [mobile, total]);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setSize((old) => (old && old.w === el.clientWidth && old.h === el.clientHeight ? old : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    let raf = 0;
    let last = NaN;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = root.current?.getBoundingClientRect();
      if (!r || r.bottom < -size.h * 0.5 || r.top > window.innerHeight * 1.5) return;
      const vh = (r.height - size.h) / Math.max(1, total);
      const pos = Math.max(0, Math.min(total, -r.top / Math.max(0.001, vh)));
      if (pos === last) return;
      last = pos;

      let i = 0;
      while (i < data.stops.length - 1 && pos > spans[i].end) i++;
      const s = spans[i];
      const walking = i > 0 && pos < s.start;
      let len = marks[i];
      if (walking) {
        const w = clamp01((pos - spans[i - 1].end) / (s.start - spans[i - 1].end));
        len = lerp(marks[i - 1], marks[i], reducedMotion ? Math.round(w) : smooth(w));
      }
      const p = road.point(len);
      const x = p.x * k;
      const y = p.y * k;
      const camX = Math.max(0, Math.min(mapW - size.w, x - size.w / 2));
      const camY = Math.max(0, Math.min(mapH - size.h, y - size.h * 0.64));
      if (world.current) world.current.style.transform = `translate3d(${-camX}px, ${-camY}px, 0)`;
      walked.current?.setAttribute('points', `${road.pts.slice(0, p.index + 1).map((q) => `${q[0]},${q[1]}`).join(' ')} ${p.x},${p.y}`);
      if (hero.current) {
        hero.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        hero.current.classList.toggle('is-walking', walking && !reducedMotion);
        hero.current.classList.toggle('is-left', walking && p.dx < -1.5);
      }
      pets.current.forEach((el, n) => {
        if (!el) return;
        const on = petsAt >= 0 && (i > petsAt || (i === petsAt && pos > s.end - 4));
        const q = road.point(Math.max(0, len - (n + 1) * (mobile ? 105 : 85)));
        el.style.transform = `translate3d(${q.x * k}px, ${q.y * k}px, 0)`;
        el.style.opacity = on ? '1' : '0';
      });
      setArmored(armorAt >= 0 && (i > armorAt || (i === armorAt && pos > s.end - 4)));

      // Bölüm ekranları: bölüme girerken açılır, çıkarken kapanır
      let veil = 0;
      data.stops.forEach((stop, n) => {
        const el = screens.current[n];
        if (!el) return;
        const q = (pos - spans[n].start) / (spans[n].end - spans[n].start);
        const enter = n === 0 ? 1 : smooth(clamp01(q / 0.1));
        const exit = n === data.stops.length - 1 ? 0 : smooth(clamp01((q - 0.9) / 0.1));
        const o = pos < spans[n].start || pos > spans[n].end ? 0 : enter * (1 - exit);
        veil = Math.max(veil, o);
        el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
        if (o <= 0.001) return;
        el.style.setProperty('--o', o.toFixed(3));
        el.style.setProperty('--q', clamp01(q).toFixed(4));
        el.dataset.step = String((stop.steps ?? []).filter((a) => q >= a).length);
      });
      if (dim.current) dim.current.style.opacity = String(veil);

      flags.current.forEach((f, n) => {
        if (!f) return;
        const done = pos > spans[n + 1].end - 4;
        f.classList.toggle('is-done', done);
        f.classList.toggle('is-now', !done && n + 1 === i);
      });
      setLevel(i);
      if (hud.current) {
        hud.current.style.opacity = String(clamp01((pos - spans[0].end + 20) / 20));
        hud.current.style.visibility = pos > spans[0].end - 20 ? 'visible' : 'hidden';
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [size, data, spans, total, road, marks, k, mapW, mapH, mobile, armorAt, petsAt]);

  // Alt şeritten bölüme atlama: ekranın içeriğinin yerine oturduğu nokta
  const jump = (n: number) => {
    const el = root.current;
    if (!el || !size) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const vh = (el.offsetHeight - size.h) / total;
    scrollToTarget(top + (spans[n].start + (spans[n].end - spans[n].start) * 0.82) * vh);
  };

  const current = data.stops[Math.max(1, level)];
  const done = level === levels ? levels : Math.max(0, level - 1);

  return (
    <section ref={root} className="relative" style={{ height: `calc(${total}vh + 100svh)` }} aria-label={t(data.label)}>
      <div ref={stage} className="sg sticky top-0 h-[100svh] overflow-hidden">
        {size && (
          <div ref={world} className="sg-world" style={{ width: mapW, height: mapH }}>
            <img src={data.map.image} alt="" draggable={false} className="block h-full w-full" />
            <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${data.map.width} ${data.map.height}`} aria-hidden>
              <polyline ref={walked} className="sg-walked" fill="none" />
            </svg>
            {data.stops.slice(1).map((s, n) => {
              const p = road.point(marks[n + 1]);
              return (
                <div key={s.kind} ref={(el) => (flags.current[n] = el)} className="sg-flag" style={{ left: p.x * k, top: p.y * k }} aria-hidden>
                  <span className="sg-flag-stars">★★★</span>
                  <span className="sg-flag-shield">{n + 1}</span>
                </div>
              );
            })}
            {data.pets.map((src, n) => (
              <img key={src} ref={(el) => (pets.current[n] = el)} src={src} alt="" className={`sg-pet sg-pet-${n}`} style={{ opacity: 0 }} />
            ))}
            <div ref={hero} className="sg-hero" aria-hidden>
              <span>
                <img src={data.heroes[armored ? 1 : 0]} alt="" />
              </span>
            </div>
          </div>
        )}
        <div ref={dim} className="sg-dim" />
        {data.stops.map((s, n) => (
          <div
            key={s.kind}
            ref={(el) => (screens.current[n] = el)}
            className={`sg-screen sg-${s.kind}`}
            data-step="0"
            style={{ visibility: n ? 'hidden' : 'visible', ['--o' as string]: n ? 0 : 1, ['--q' as string]: 0 } as CSSProperties}
          >
            <Screen stop={s} data={data} number={n} />
          </div>
        ))}
        <div ref={hud} className="sg-hud" style={{ visibility: 'hidden' }}>
          <p className="sg-hud-level">
            <span>
              {t(data.level)} {Math.max(1, level)}/{levels}
            </span>
            <strong>{current.flag && t(current.flag)}</strong>
          </p>
          <div className="sg-hud-dots">
            {data.stops.slice(1).map((s, n) => (
              <button
                key={s.kind}
                type="button"
                onClick={() => jump(n + 1)}
                className={n + 1 === level ? 'is-now' : n + 1 < level ? 'is-done' : undefined}
                aria-label={`${t(data.skip)} ${n + 1} ${s.flag ? t(s.flag) : ''}`}
                aria-current={n + 1 === level ? 'step' : undefined}
              >
                <span />
              </button>
            ))}
          </div>
          <p className="sg-hud-stars">
            <span aria-hidden>★</span> {done * 3}/{levels * 3}
          </p>
        </div>
      </div>
    </section>
  );
}
