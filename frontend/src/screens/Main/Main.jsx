// The main portfolio page: every section top to bottom, plus the loader on a first visit
// and the 404 screen for an unknown #address.
import { useEffect, useState } from 'react';
import CertViewer from '../../components/CertViewer/CertViewer';
import LiveBackground from '../../components/LiveBackground/LiveBackground';
import Modal from '../../components/Modal/Modal';
import ProjectMap from '../../components/ProjectMap/ProjectMap';
import Toast from '../../components/Toast/Toast';
import Nav from '../../sections/Nav/Nav';
import Hero from '../../sections/Hero/Hero';
import Services from '../../sections/Services/Services';
import Work from '../../sections/Work/Work';
import Process from '../../sections/Process/Process';
import Stack from '../../sections/Stack/Stack';
import Experience from '../../sections/Experience/Experience';
import Terminal from '../../sections/Terminal/Terminal';
import Contact from '../../sections/Contact/Contact';
import Footer from '../../sections/Footer/Footer';
import Loader, { isFirstVisit } from '../Loader/Loader';
import NotFound from '../NotFound/NotFound';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const knownHash = (h) => {
  if (!h || h === '#' || h === '#top' || h === '#main') return true;
  try { return !!document.getElementById(decodeURIComponent(h.slice(1))); } catch (e) { return false; }
};

let wired = false;
const startPageWhenReady = () => Promise.all([import('../../site.js'), import('../../lib/reveal.js')]).then(([, r]) => r.startPage()); // section behaviour is attached once per page load

export default function Main() {
  const [showLoader] = useState(() => isFirstVisit() && !reduce);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    if (wired) return;
    wired = true;
    Promise.all([import('../../site.js'), import('../../lib/reveal.js')]).then(([, reveal]) => {
      if (!showLoader) reveal.startPage();
      if (!knownHash(window.__h0)) setLost(true);
    });
    const onHash = () => {
      if (location.hash === '#maintenance') { location.reload(); return; }
      if (!knownHash(location.hash)) setLost(true);
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, [showLoader]);

  const backHome = () => {
    setLost(false);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    scrollTo(0, 0);
  };

  return (
    <>
      <LiveBackground />
      <CertViewer />
      <a className="skip" href="#main">Skip to content</a>
      {lost && <NotFound onHome={backHome} />}
      {showLoader && <Loader onDone={startPageWhenReady} />}
      <Nav />
      <main id="main">
        <Hero />
        <Services />
        <Work />
        <Process />
        <Stack />
        <Experience />
        <Terminal />
        <Contact />
      </main>
      <Footer />
      <ProjectMap />
      <Modal />
      <Toast />
    </>
  );
}
