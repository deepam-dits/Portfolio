// Decides which screen to show: maintenance, the main page, or 404 for unknown paths.
import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { getStatus } from './api/client';
import Main from './screens/Main/Main';
import Maintenance from './screens/Maintenance/Maintenance';
import NotFound from './screens/NotFound/NotFound';

// Preview the maintenance screen without switching it on: add #maintenance or ?maintenance to the address.
const previewMaintenance = () => window.__h0 === '#maintenance' || new URLSearchParams(location.search).has('maintenance');

export default function App() {
  const [status, setStatus] = useState(() => (previewMaintenance() ? { maintenance: true } : null));
  const navigate = useNavigate();

  useEffect(() => {
    if (status) return;
    getStatus()
      .then((r) => setStatus(r.ok ? r.body : { maintenance: false }))
      .catch(() => setStatus({ maintenance: false })); // backend unreachable: still show the site
  }, [status]);

  if (!status) return null;
  if (status.maintenance) return <Maintenance backBy={status.back_by} />;

  return (
    <Routes>
      <Route path="/" element={<Main />} />
      <Route path="*" element={<NotFound onHome={() => navigate('/')} />} />
    </Routes>
  );
}
