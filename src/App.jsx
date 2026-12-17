import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { getOroscopoDelGiorno } from './services/horoscopeService';
import Hero from './components/Hero/Hero';
import ZodiacGrid from './components/ZodiacGrid/ZodiacGrid';
import HoroscopeCard from './components/HoroscopeCard/HoroscopeCard';
import PrivacyPolicy from './components/PrivacyPolicy';
import CookiePolicy from './components/CookiePolicy';
import './App.css';

const BIG_BANG_PARTICLES = [
  { tx: '0px', ty: '-220px', size: '4px', delay: '0.26s', tone: 'gold' },
  { tx: '85px', ty: '-200px', size: '3px', delay: '0.30s', tone: 'white' },
  { tx: '155px', ty: '-155px', size: '5px', delay: '0.28s', tone: 'gold' },
  { tx: '215px', ty: '-95px', size: '2.5px', delay: '0.34s', tone: 'indigo' },
  { tx: '250px', ty: '-18px', size: '4px', delay: '0.27s', tone: 'white' },
  { tx: '230px', ty: '72px', size: '3.5px', delay: '0.32s', tone: 'gold' },
  { tx: '175px', ty: '148px', size: '4.5px', delay: '0.29s', tone: 'indigo' },
  { tx: '105px', ty: '205px', size: '3px', delay: '0.35s', tone: 'white' },
  { tx: '18px', ty: '230px', size: '4px', delay: '0.26s', tone: 'gold' },
  { tx: '-74px', ty: '212px', size: '2.5px', delay: '0.33s', tone: 'white' },
  { tx: '-152px', ty: '165px', size: '5px', delay: '0.28s', tone: 'gold' },
  { tx: '-218px', ty: '96px', size: '3px', delay: '0.31s', tone: 'indigo' },
  { tx: '-248px', ty: '12px', size: '4px', delay: '0.27s', tone: 'white' },
  { tx: '-226px', ty: '-78px', size: '3.5px', delay: '0.34s', tone: 'gold' },
  { tx: '-168px', ty: '-152px', size: '4.5px', delay: '0.29s', tone: 'indigo' },
  { tx: '-96px', ty: '-204px', size: '3px', delay: '0.32s', tone: 'white' },
  { tx: '125px', ty: '-95px', size: '2px', delay: '0.38s', tone: 'gold' },
  { tx: '140px', ty: '42px', size: '2.5px', delay: '0.36s', tone: 'white' },
  { tx: '58px', ty: '138px', size: '2px', delay: '0.40s', tone: 'indigo' },
  { tx: '-118px', ty: '110px', size: '2.5px', delay: '0.37s', tone: 'gold' },
  { tx: '-145px', ty: '-36px', size: '2px', delay: '0.39s', tone: 'white' },
  { tx: '-54px', ty: '-134px', size: '2.5px', delay: '0.36s', tone: 'indigo' },
];

function MainApp() {
  const [loading, setLoading] = useState(true);
  const [selectedSign, setSelectedSign] = useState(null);
  const [horoscopeData, setHoroscopeData] = useState(null);
  const [isFetching, setIsFetching] = useState(false);

  // 1. Splash Screen iniziale (animazione Big Bang)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2700);
    return () => clearTimeout(timer);
  }, []);

  // 2. Funzione per gestire il click su un segno
  const handleSignClick = async (sign) => {
    setIsFetching(true);
    setSelectedSign(sign);

    try {
      const data = await getOroscopoDelGiorno(sign);
      setHoroscopeData(data);
    } catch (error) {
      console.error("Errore nel recupero oroscopo:", error);
    } finally {
      setIsFetching(false);
    }
  };

  // 3. Chiusura modale
  const handleClose = () => {
    setSelectedSign(null);
    setHoroscopeData(null);
  };

  // Render dello Splash Screen
  if (loading) {
    return (
      <div className="splash-screen" role="status" aria-live="polite">
        <div className="bigbang-stage" aria-hidden="true">
          <div className="bigbang-nebula"></div>
          <div className="bigbang-shockwave"></div>
          <div className="bigbang-shockwave bigbang-shockwave--secondary"></div>
          <div className="bigbang-core"></div>
          <div className="bigbang-field">
            {BIG_BANG_PARTICLES.map((particle, index) => (
              <span
                key={index}
                className={`bigbang-particle bigbang-particle--${particle.tone}`}
                style={{
                  '--tx': particle.tx,
                  '--ty': particle.ty,
                  '--size': particle.size,
                  '--delay': particle.delay,
                }}
              />
            ))}
          </div>
        </div>

        <div className="loader-content">
          <div className="splash-logo-wrap">
            <img src="/android-chrome-192x192.png" alt="Logo L'Oroscopo del Cavaliere" className="pulse-logo" />
          </div>
          <h1 className="gold-text">L'Oroscopo del Cavaliere</h1>
          <p className="splash-subtitle">Le stelle si stanno allineando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-main">
      {/* Hero section with zodiac orbit and sign personalities */}
      <Hero />

      <header className="app-header">
        <h1 className="app-title">Scegli il tuo Segno</h1>
        <div className="header-underline"></div>
      </header>

      <main className="container">
        <ZodiacGrid onSignSelect={handleSignClick} />

        {/* Mostriamo la card solo se un segno è selezionato */}
        {selectedSign && (
          <div className={`modal-overlay ${isFetching ? 'loading-data' : 'active'}`}>
            {isFetching ? (
              <div className="spinner-gold"></div>
            ) : (
              <HoroscopeCard
                sign={selectedSign}
                data={horoscopeData}
                onClose={handleClose}
              />
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p className="footer-notice">Le previsioni astrali si rinnovano quotidianamente con il sorgere di ogni nuovo giorno, a partire dalla mezzanotte.</p>
        <p>© 2026 L'Oroscopo del Cavaliere. Le stelle ti guidano.</p>
        <p className="footer-credit">
          Realizzato da{' '}
          <a
            href="https://www.cavalieridelcodice.it"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-site-link"
          >
            Cavalieri del Codice — www.cavalieridelcodice.it
          </a>
        </p>
        <div className="footer-links">
          <Link to="/privacy" className="footer-link">Privacy Policy</Link>
          <span className="separator">|</span>
          <Link to="/cookie" className="footer-link">Cookie Policy</Link>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <Routes>
          <Route path="/" element={<MainApp />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/cookie" element={<CookiePolicy />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;