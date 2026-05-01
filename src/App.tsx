import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LogsProvider } from './hooks/LogsProvider';
import { SettingsProvider } from './hooks/SettingsProvider';
import { useSettings } from './hooks/useSettings';
import { BottomNav } from './components/BottomNav';
import Dashboard from './pages/Dashboard';
import Pillars from './pages/Pillars';
import Progress from './pages/Progress';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import EditToday from './pages/EditToday';
import AfterWaking from './checkins/AfterWaking';
import MidShift from './checkins/MidShift';
import BeforeSleep from './checkins/BeforeSleep';

function Shell() {
  const location = useLocation();
  const isCheckIn = location.pathname.startsWith('/checkin/');

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex-1 pb-2">
        <Outlet />
      </div>
      {!isCheckIn && <BottomNav />}
    </div>
  );
}

function AppRoutes() {
  const { settings } = useSettings();
  return (
    <LogsProvider settings={settings}>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Dashboard />} />
          <Route path="pillars" element={<Pillars />} />
          <Route path="progress" element={<Progress />} />
          <Route path="insights" element={<Insights />} />
          <Route path="settings" element={<Settings />} />
          <Route path="checkin/after-waking" element={<AfterWaking />} />
          <Route path="checkin/mid-shift" element={<MidShift />} />
          <Route path="checkin/before-sleep" element={<BeforeSleep />} />
          <Route path="checkin/edit" element={<EditToday />} />
        </Route>
      </Routes>
    </LogsProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppRoutes />
    </SettingsProvider>
  );
}
