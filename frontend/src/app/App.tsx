import { Route, Routes } from "react-router-dom";
import { AccountGate } from "app/AccountGate";
import { ConnectErrorPage } from "pages/connect-error/ConnectErrorPage";
import { ConnectSuccessPage } from "pages/connect-success/ConnectSuccessPage";
import { SpotifyDashboardPage } from "pages/spotify-dashboard/SpotifyDashboardPage";

function App() {
  return (
    <Routes>
      <Route element={<AccountGate />}>
        <Route path="/" element={<SpotifyDashboardPage />} />
      </Route>
      <Route path="/connect/success" element={<ConnectSuccessPage />} />
      <Route path="/connect/error" element={<ConnectErrorPage />} />
    </Routes>
  );
}

export default App;
