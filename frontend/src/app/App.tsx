import { Routes, Route } from "react-router-dom";
import { SpotifyDashboardPage } from "pages/spotify-dashboard/SpotifyDashboardPage";
import { ConnectErrorPage } from "pages/connect-error/ConnectErrorPage";
import { ConnectSuccessPage } from "pages/connect-success/ConnectSuccessPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<SpotifyDashboardPage />} />
      <Route path="/connect/success" element={<ConnectSuccessPage />} />
      <Route path="/connect/error" element={<ConnectErrorPage />} />
    </Routes>
  );
}

export default App;
