import { Routes, Route } from "react-router-dom";
import { SpotifyDashboardPage } from "pages/spotify-dashboard/SpotifyDashboardPage";
import { ConnectSuccessPage } from "pages/connect-success/ConnectSuccessPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<SpotifyDashboardPage />} />
      <Route path="/connect/success" element={<ConnectSuccessPage />} />
    </Routes>
  );
}

export default App;
