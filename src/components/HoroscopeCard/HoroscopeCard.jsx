import React from 'react';
import ZodiacIcon from '../ZodiacIcon/ZodiacIcon';
import './HoroscopeCard.css';

const COLOR_SWATCH_MAP = [
  ['ruggine', '#b45309'],
  ['corallo', '#f97316'],
  ['bordeaux', '#9f1239'],
  ['amaranto', '#be123c'],
  ['rosso', '#ef4444'],
  ['turchese', '#14b8a6'],
  ['ottanio', '#0f766e'],
  ['azzurro', '#38bdf8'],
  ['celeste', '#7dd3fc'],
  ['blu', '#3b82f6'],
  ['salvia', '#84a98c'],
  ['smeraldo', '#10b981'],
  ['oliva', '#65a30d'],
  ['verde', '#22c55e'],
  ['ocra', '#ca8a04'],
  ['senape', '#d97706'],
  ['oro', '#fbbf24'],
  ['giallo', '#facc15'],
  ['arancione', '#fb923c'],
  ['pesca', '#fdba74'],
  ['lilla', '#c084fc'],
  ['lavanda', '#a78bfa'],
  ['prugna', '#7e22ce'],
  ['viola', '#9333ea'],
  ['cipria', '#f9a8d4'],
  ['fucsia', '#ec4899'],
  ['rosa', '#f472b6'],
  ['perla', '#f1f5f9'],
  ['panna', '#fef3c7'],
  ['avorio', '#fef9c3'],
  ['bianco', '#f8fafc'],
  ['argento', '#cbd5e1'],
  ['ardesia', '#64748b'],
  ['grigio', '#94a3b8'],
  ['antracite', '#334155'],
  ['nero', '#1e293b'],
  ['rame', '#c2410c'],
  ['bronzo', '#a16207'],
  ['marrone', '#92400e'],
  ['beige', '#d6c7a9'],
  ['sabbia', '#e2c799']
];

const resolveColorSwatch = (colorName = '') => {
  const normalized = colorName.toLowerCase();
  const match = COLOR_SWATCH_MAP.find(([keyword]) => normalized.includes(keyword));
  return match ? match[1] : '#c084fc';
};

const HoroscopeCard = ({ sign, data, onClose }) => {
  if (!data) return null;

  const renderStars = (rating) => {
    return "⭐".repeat(rating || 0);
  };

  return (
    <article className="horoscope-card-overlay">
      <div className="card-header">
        <div className="title-group">
          <div style={{ width: '40px', height: '40px', color: 'var(--color-primary)', marginBottom: '0.5rem', }}>
            <ZodiacIcon signId={sign.id} />
          </div>
          <h2 className="sign-title">{sign.name}</h2>
          <div className="rating-stars">{renderStars(data.rating)}</div>
          <p className="current-date">{data.date}</p>
          {data.isStale && (
            <p className="current-date">Aggiornamento di oggi in corso: intanto leggi l'ultimo oroscopo disponibile.</p>
          )}
        </div>
        <button className="close-btn" onClick={onClose} aria-label="Chiudi">
          &times;
        </button>
      </div>

      <div className="horoscope-content scrollable">
        {data.love && (
          <section className="horoscope-section">
            <h3>💖 Amore</h3>
            <p>{data.love}</p>
          </section>
        )}

        {data.work && (
          <section className="horoscope-section">
            <h3>💼 Lavoro e soldi</h3>
            <p>{data.work}</p>
          </section>
        )}

        {data.health && (
          <section className="horoscope-section">
            <h3>🌿 Salute e benessere</h3>
            <p>{data.health}</p>
          </section>
        )}

        {data.luck && (
          <section className="horoscope-section">
            <h3>🍀 Fortuna</h3>
            <p>{data.luck}</p>
          </section>
        )}

        {!data.love && <p>{data.text}</p>}
      </div>

      <div className="horoscope-footer">
        {data.tip && (
          <div className="footer-callout footer-callout--tip">
            <span className="footer-callout-label">✨ Consiglio del giorno</span>
            <p className="footer-callout-text">{data.tip}</p>
          </div>
        )}
        {data.avoid && (
          <div className="footer-callout footer-callout--avoid">
            <span className="footer-callout-label">⚠️ Da evitare</span>
            <p className="footer-callout-text">{data.avoid}</p>
          </div>
        )}
        {(data.luckyNumber || data.color || data.luckyTime) && (
          <div className="lucky-grid">
            {data.luckyNumber && (
              <div className="lucky-pill lucky-pill--number">
                <span className="lucky-pill-label">Numero fortunato</span>
                <span className="lucky-pill-value">{data.luckyNumber}</span>
              </div>
            )}
            {data.color && (
              <div className="lucky-pill lucky-pill--color">
                <span className="lucky-pill-label">Colore del giorno</span>
                <span className="lucky-pill-value lucky-pill-value--color">
                  <span
                    className="color-swatch"
                    style={{ backgroundColor: resolveColorSwatch(data.color) }}
                    aria-hidden="true"
                  />
                  {data.color}
                </span>
              </div>
            )}
            {data.luckyTime && (
              <div className="lucky-pill lucky-pill--time">
                <span className="lucky-pill-label">Ora fortunata</span>
                <span className="lucky-pill-value">{data.luckyTime}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default HoroscopeCard;