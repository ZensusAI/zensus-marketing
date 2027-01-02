import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { grantCapturing } from "./lib/analytics/events";
import { clearTrackingStorage, readConsent } from "./lib/consent";

// Nothing that tracks a visitor loads before they accept (ConsentBanner). One
// who accepted earlier is opted in here, before render, so the entry pageview is
// captured. For anyone else, remove what the trackers stored in the past.
if (readConsent() === "granted") grantCapturing();
else clearTrackingStorage();

createRoot(document.getElementById("root")!).render(<App />);
