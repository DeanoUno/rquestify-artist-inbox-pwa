import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// --- Safari-safe artistId handling ---
// Safari PWAs cannot have query params in manifest start_url,
// so we add the artistId AFTER the app launches.

const params = new URLSearchParams(window.location.search);
let artistId = params.get("artistId");

if (!artistId) {
  artistId = "deanouno";
  window.history.replaceState(
    {},
    "",
    "/?artistId=deanouno"
  );
}

// --- React bootstrap ---
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
