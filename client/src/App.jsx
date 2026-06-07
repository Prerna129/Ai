import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Plan from './pages/Plan';
import Transport from './pages/Transport';
import Stays from './pages/Stays';
import Attractions from './pages/Attractions';
import Recommendations from './pages/Recommendations';
import Match from './pages/Match';
import Weather from './pages/Weather';
import Dining from './pages/Dining';
import Schedules from './pages/Schedules';
import Notifications from './pages/Notifications';
import Journal from './pages/Journal';
import Budget from './pages/Budget';
import Guides from './pages/Guides';
import Explore from './pages/Explore';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="plan" element={<Plan />} />
        <Route path="transport" element={<Transport />} />
        <Route path="stays" element={<Stays />} />
        <Route path="attractions" element={<Attractions />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="match" element={<Match />} />
        <Route path="weather" element={<Weather />} />
        <Route path="dining" element={<Dining />} />
        <Route path="schedules" element={<Schedules />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="journal" element={<Journal />} />
        <Route path="budget" element={<Budget />} />
        <Route path="guides" element={<Guides />} />
        <Route path="explore" element={<Explore />} />
      </Route>
    </Routes>
  );
}
