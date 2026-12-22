import { Navigate, Route, Routes } from "react-router-dom";
import { AccountGate } from "app/AccountGate";
import { isDemo } from "demo/demoMode";
import { ScrollToTop } from "app/ScrollToTop";
import { ArtistPage } from "pages/artist/ArtistPage";
import { ConnectErrorPage } from "pages/connect-error/ConnectErrorPage";
import { ConnectSuccessPage } from "pages/connect-success/ConnectSuccessPage";
import { DemoPage } from "pages/demo/DemoPage";
import { SpotifyDashboardPage } from "pages/spotify-dashboard/SpotifyDashboardPage";
import { TopArtistsPage } from "pages/top/TopArtistsPage";
import { TopTracksPage } from "pages/top/TopTracksPage";
import { TrackPage } from "pages/track/TrackPage";
import { WrappedPage } from "pages/wrapped/WrappedPage";

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<AccountGate />}>
          <Route path="/" element={<SpotifyDashboardPage />} />
          <Route path="/top/tracks" element={<TopTracksPage />} />
          <Route path="/top/artists" element={<TopArtistsPage />} />
          <Route path="/wrapped" element={<WrappedPage />} />
          <Route path="/tracks/:id" element={<TrackPage />} />
          <Route path="/artists/:id" element={<ArtistPage />} />
        </Route>
        <Route path="/demo" element={<DemoPage />} />
        {!isDemo && (
          <>
            <Route path="/connect/success" element={<ConnectSuccessPage />} />
            <Route path="/connect/error" element={<ConnectErrorPage />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
