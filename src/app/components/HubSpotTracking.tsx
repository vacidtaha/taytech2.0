"use client";

import { useEffect } from "react";
import { CONSENT_CHANGED_EVENT, readConsent } from "@/lib/consent";

/**
 * HubSpot izleme kodu — KVKK/GDPR uyumlu, onaya bağlı yükleme.
 *
 * Script yalnızca ziyaretçi "Analitik" çerezlere onay verdiğinde <body> içine
 * eklenir; onay yoksa hiç yüklenmez, dolayısıyla HubSpot çerezi de set edilmez.
 * Kullanıcı onayı geri çekerse HubSpot izleme durdurulur (doNotTrack).
 *
 * Hub ID ve bölge HubSpot hesabından alınır (public değerler, gizli değildir).
 */
const HUBSPOT_HUB_ID = "149104386";
const HUBSPOT_REGION = "eu1";
const HUBSPOT_SRC = `https://js-${HUBSPOT_REGION}.hs-scripts.com/${HUBSPOT_HUB_ID}.js`;
const SCRIPT_ID = "hs-script-loader";

export default function HubSpotTracking() {
  useEffect(() => {
    const loadScript = () => {
      if (document.getElementById(SCRIPT_ID)) return;
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.type = "text/javascript";
      script.async = true;
      script.defer = true;
      script.src = HUBSPOT_SRC;
      document.body.appendChild(script);
    };

    const stopTracking = () => {
      // Script zaten yüklüyse ve onay geri çekildiyse izlemeyi durdur.
      if (!document.getElementById(SCRIPT_ID)) return;
      window._hsq = window._hsq || [];
      window._hsq.push(["doNotTrack"]);
      window._hsq.push(["revokeCookieConsent"]);
    };

    const sync = () => {
      if (readConsent()?.analytics) loadScript();
      else stopTracking();
    };

    sync();
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
  }, []);

  return null;
}
