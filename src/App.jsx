import { Navigate, Route, Routes } from 'react-router-dom';
import SweetyPage from './pages/SweetyPage.jsx';
import CreatorDashboard from './pages/CreatorDashboard.jsx';
import CardViewer from './pages/CardViewer.jsx';

export default function App() {
  return (
    <Routes>
      {/* Redirect root straight to /create so /radhaji stays completely private and unlinked */}
      <Route path="/" element={<Navigate to="/create" replace />} />
      <Route path="/radhaji" element={<SweetyPage />} />
      <Route path="/create" element={<CreatorDashboard />} />
      <Route path="/card/:id" element={<CardViewer />} />
    </Routes>
  );
}
