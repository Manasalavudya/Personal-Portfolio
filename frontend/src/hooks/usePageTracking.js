import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";

export function usePageTracking() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    api
      .post("/api/analytics/visit", {
        page_path: location.pathname || "/",
        referrer: document.referrer || null,
      })
      .catch(() => {
        // Non-blocking analytics
      });
  }, [location.pathname]);
}
