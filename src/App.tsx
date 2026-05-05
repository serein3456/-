import { useState, useEffect } from 'react';
import Header from './components/layout/Header';
import DesktopLayout from './components/layout/DesktopLayout';
import MobileLayout from './components/layout/MobileLayout';

function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header compact={isMobile} />
      {isMobile ? <MobileLayout /> : <DesktopLayout />}
    </div>
  );
}

export default App;
