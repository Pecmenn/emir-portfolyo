import type { CSSProperties } from 'react';
import type { SagaData, SagaStop } from '../../content';
import { useLang } from '../../lib/i18n';

// Bölüm ekranları. Hareketler saga.css'te --q (bölüm ilerlemesi) ve data-step üzerinden tanımlanır;
// sg-pop sınıflı öğe, bölüm ilerlemesi --a değerine gelince yerine oturur.

const at = (a: number, extra?: Record<string, string | number>) => ({ '--a': a, ...extra }) as CSSProperties;

function Card({ stop, number }: { stop: SagaStop; number: number }) {
  const { t } = useLang();
  return (
    <div className="sg-card">
      <p className="sg-ribbon">
        {number}. {stop.flag && t(stop.flag)}
      </p>
      <h2 className="sg-title">{t(stop.title)}</h2>
      {stop.text && <p className="sg-text">{t(stop.text)}</p>}
      {stop.note && <p className="sg-note">{t(stop.note)}</p>}
    </div>
  );
}

export default function Screen({ stop, data, number }: { stop: SagaStop; data: SagaData; number: number }) {
  const { t, lang } = useLang();
  const items = stop.items;
  const card = <Card stop={stop} number={number} />;

  switch (stop.kind) {
    case 'cover':
      return (
        <div className="sg-cover-in" style={{ backgroundImage: `url(${data.arena})` }}>
          <div className="sg-rays-bg" aria-hidden />
          <div className="sg-cover-head">
            {stop.kicker && <p className="sg-ribbon">{t(stop.kicker)}</p>}
            <img src={data.logo} alt="Mystic Match: Warrior Quest" className="sg-cover-logo" />
            <h2 className="sg-title">{t(stop.title)}</h2>
            <p className="sg-cover-hint">
              {stop.text && t(stop.text)} <span aria-hidden>↓</span>
            </p>
          </div>
          <div className="sg-cover-cast" aria-hidden>
            <div className="sg-cover-team">
              <img src={items[1].image} alt="" className="sg-c-pet" />
              <img src={items[0].image} alt="" className="sg-c-hero" />
              <img src={items[2].image} alt="" className="sg-c-pet" />
            </div>
            <div className="sg-cover-foes">
              {items.slice(3).map((it) => (
                <img key={it.image} src={it.image} alt="" />
              ))}
            </div>
          </div>
        </div>
      );

    case 'guild':
      return (
        <div className="sg-layout">
          {card}
          <ol className="sg-tools">
            {items.map((it, i) => (
              <li key={it.code} className="sg-tool sg-pop" style={at(0.12 + i * 0.13)}>
                <span className="sg-tool-code" aria-hidden>
                  {it.code}
                </span>
                <span>
                  <strong>{it.label && t(it.label)}</strong>
                  <span>{it.text && t(it.text)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      );

    case 'match': {
      const [piece, result, hero, enemy, ...others] = items;
      // 3×3 tahta: 0, 1 ve 3. gözler eşleşen üçlü (mağaza görselindeki L biçimi)
      const board = [piece, piece, others[0], piece, others[1], others[2], others[3], others[4], others[0]];
      return (
        <div className="sg-layout">
          {card}
          <div className="sg-fight">
            <div className="sg-duel" style={{ backgroundImage: `url(${data.arena})` }}>
              <img src={hero.image} alt="" className="sg-duel-hero" />
              <img src={result.image} alt="" className="sg-duel-shot" />
              <div className="sg-duel-foe">
                <span className="sg-hp">
                  <span />
                </span>
                <img src={enemy.image} alt="" />
              </div>
              <span className="sg-hit" aria-hidden>
                −70
              </span>
              <p className="sg-say">
                {(stop.messages ?? []).map((m, i) => (
                  <span key={`${lang}-${i}`} data-i={i}>
                    {t(m)}
                  </span>
                ))}
              </p>
            </div>
            <div className="sg-board" aria-hidden>
              {board.map((it, i) => (
                <span key={i} className={`sg-cell ${[0, 1, 3].includes(i) ? `is-match m${i}` : ''}`}>
                  <img src={it.image} alt="" />
                  {i === 0 && <img src={result.image} alt="" className="sg-merged" />}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'arsenal':
      return (
        <div className="sg-layout">
          {card}
          <ul className="sg-weapons">
            {items.map((it, i) => (
              <li key={it.image} className="sg-weapon sg-pop" style={at(0.08 + i * 0.055)}>
                <img src={it.image} alt="" />
                <span>{it.label && t(it.label)}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'arena':
      return (
        <div className="sg-layout sg-stack">
          {card}
          <ul className="sg-foes" style={{ backgroundImage: `url(${data.arena})` }}>
            {items.map((it, i) => (
              <li key={it.image} className="sg-pop" style={at(0.08 + i * 0.062)}>
                <img src={it.image} alt="" />
              </li>
            ))}
          </ul>
        </div>
      );

    case 'armor': {
      const sets = items.slice(0, 4);
      return (
        <div className="sg-layout">
          {card}
          <div className="sg-wardrobe">
            <div className="sg-rays sg-armor-stage">
              {sets.map((it, i) => (
                <figure key={it.image} data-i={i}>
                  <img src={it.image} alt="" />
                  <figcaption>{it.label && t(it.label)}</figcaption>
                </figure>
              ))}
              <img src={items[4].image} alt="" className="sg-parts" />
            </div>
            <ul className="sg-armor-dots" aria-hidden>
              {sets.map((it, i) => (
                <li key={it.image} data-i={i}>
                  <img src={it.image} alt="" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    case 'pets':
      return (
        <div className="sg-layout">
          {card}
          <div className="sg-petcards">
            {items.map((it, i) => (
              <figure key={it.image} className={`sg-petcard p${i}`} style={at(0.1 + i * 0.2)}>
                <img src={it.image} alt="" />
                <figcaption className="sg-ribbon">{it.label && t(it.label)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      );

    case 'build': {
      const [draft, final, ...models] = items;
      return (
        <div className="sg-layout">
          {card}
          <div className="sg-works">
            <div className="sg-wipe">
              <img src={draft.image} alt="" />
              <img src={final.image} alt="" className="sg-wipe-final" />
              <span className="sg-wipe-line" aria-hidden />
              {stop.messages?.map((m, i) => (
                <span key={i} className={`sg-wipe-tag t${i}`}>
                  {t(m)}
                </span>
              ))}
            </div>
            <ul className="sg-models">
              {models.map((it, i) => (
                <li key={it.image} className="sg-pop" style={at(0.12 + i * 0.05)}>
                  <img src={it.image} alt="" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    case 'kit': {
      // Sıra build-saga.py'dekiyle aynı
      const names = ['win', 'lose', 'star', 'red', 'yellow', 'swap', 'noads', 'flag', 'scroll', 'bar'];
      return (
        <div className="sg-layout">
          {card}
          <div className="sg-kitbox">
            <ul className="sg-swatches">
              {stop.colors?.map((c, i) => (
                <li key={c} className="sg-pop" style={at(0.08 + i * 0.025, { background: c })} title={c} />
              ))}
            </ul>
            <div className="sg-pieces">
              {items.map((it, i) => (
                <img key={it.image} src={it.image} alt="" className={`sg-pop k-${names[i]}`} style={at(0.18 + i * 0.045)} />
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'store':
      return (
        <div className="sg-layout sg-stack">
          {card}
          <ul className="sg-shots">
            {items.slice(0, 6).map((it, i) => (
              <li key={it.image} className="sg-pop" style={at(0.08 + i * 0.075, { '--n': i - 2.5 })}>
                <img src={it.image} alt="" />
              </li>
            ))}
          </ul>
          <img src={items[6].image} alt="" className="sg-store-page sg-pop" style={at(0.6)} />
        </div>
      );

    case 'victory': {
      const [crest, star, hero, griffin, dragon, logo] = items;
      return (
        <div className="sg-win">
          <div className="sg-rays-bg" aria-hidden />
          <div className="sg-win-crest">
            <img src={crest.image} alt="" />
            {[0, 1, 2].map((i) => (
              <img key={i} src={star.image} alt="" className={`sg-win-star s${i}`} style={at(0.12 + i * 0.12)} />
            ))}
          </div>
          <h2 className="sg-win-title sg-pop" style={at(0.42)}>
            {t(stop.title)}
          </h2>
          <div className="sg-win-team sg-pop" style={at(0.48)} aria-hidden>
            <img src={griffin.image} alt="" />
            <img src={hero.image} alt="" className="sg-c-hero" />
            <img src={dragon.image} alt="" />
          </div>
          <div className="sg-win-foot sg-pop" style={at(0.54)}>
            <img src={logo.image} alt="Mystic Match: Warrior Quest" />
            {stop.text && <p>{t(stop.text)}</p>}
            {stop.note && <p className="sg-note">{t(stop.note)}</p>}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
