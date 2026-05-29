import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./MapSection.css";

// Fix default marker icons issue with Vite/webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const CITIES = [
  { name: { ru: "Алматы",    kz: "Алматы",    en: "Almaty"    }, masters: 890, lat: 43.238,  lng: 76.889  },
  { name: { ru: "Астана",    kz: "Астана",    en: "Astana"    }, masters: 720, lat: 51.180,  lng: 71.446  },
  { name: { ru: "Шымкент",   kz: "Шымкент",   en: "Shymkent"  }, masters: 340, lat: 42.317,  lng: 69.596  },
  { name: { ru: "Кар-да",    kz: "Қарағанды", en: "Karaganda" }, masters: 210, lat: 49.807,  lng: 73.089  },
  { name: { ru: "Атырау",    kz: "Атырау",    en: "Atyrau"    }, masters: 130, lat: 47.117,  lng: 51.921  },
  { name: { ru: "Актобе",    kz: "Ақтөбе",    en: "Aktobe"    }, masters:  95, lat: 50.300,  lng: 57.154  },
  { name: { ru: "Павлодар",  kz: "Павлодар",  en: "Pavlodar"  }, masters:  78, lat: 52.285,  lng: 76.967  },
  { name: { ru: "Усть-Кам.",kz: "Өскемен",   en: "Ust-K"     }, masters:  60, lat: 49.948,  lng: 82.628  },
];

function createIcon(masters) {
  const size = masters >= 500 ? 52 : masters >= 200 ? 44 : 36;
  const color = masters >= 500 ? "#1A56DB" : masters >= 200 ? "#2563EB" : "#3B82F6";
  const html = `
    <div style="
      width:${size}px;height:${size}px;
      background:${color};
      border:3px solid #fff;
      border-radius:50%;
      box-shadow:0 4px 16px rgba(26,86,219,.45),0 0 0 6px rgba(26,86,219,.18);
      display:flex;align-items:center;justify-content:center;
      color:#fff;font-size:11px;font-weight:800;font-family:Manrope,sans-serif;
      cursor:pointer;
      transition:transform .2s;
    ">${masters >= 100 ? masters : ""}</div>
  `;
  return L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size/2, size/2] });
}

export default function MapSection({ lang }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const t = (obj) => obj[lang] || obj.ru;

  const label = {
    title: { ru: "Наши мастера по городам", kz: "Біздің шеберлер қалаларда", en: "Our masters across cities" },
    sub:   { ru: "Работаем в 12 городах Казахстана", kz: "Қазақстанның 12 қаласында жұмыс жасаймыз", en: "Working in 12 cities of Kazakhstan" },
    masters: { ru: "мастеров", kz: "маман", en: "masters" },
  };

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [48.0, 67.0],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    mapInstanceRef.current = map;

    // OpenStreetMap tile layer (looks clean and modern)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    // Attribution small
    L.control.attribution({ prefix: false })
      .addAttribution('© <a href="https://openstreetmap.org">OpenStreetMap</a>')
      .addTo(map);

    // City markers
    CITIES.forEach((city) => {
      const icon = createIcon(city.masters);
      const marker = L.marker([city.lat, city.lng], { icon }).addTo(map);

      const popupHtml = `
        <div style="font-family:Manrope,sans-serif;min-width:130px;padding:2px 0">
          <div style="font-size:15px;font-weight:800;color:#0D1117;margin-bottom:4px">${city.name[lang] || city.name.ru}</div>
          <div style="font-size:13px;color:#1A56DB;font-weight:700">${city.masters} ${label.masters[lang] || label.masters.ru}</div>
        </div>
      `;
      marker.bindPopup(popupHtml, {
        closeButton: false,
        offset: [0, -10],
        className: "mastar-popup",
      });

      marker.on("mouseover", () => marker.openPopup());
      marker.on("mouseout",  () => marker.closePopup());
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update popups language when lang changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        const city = CITIES.find(
          (c) => Math.abs(c.lat - layer.getLatLng().lat) < 0.001
        );
        if (city) {
          layer.setPopupContent(`
            <div style="font-family:Manrope,sans-serif;min-width:130px;padding:2px 0">
              <div style="font-size:15px;font-weight:800;color:#0D1117;margin-bottom:4px">${city.name[lang] || city.name.ru}</div>
              <div style="font-size:13px;color:#1A56DB;font-weight:700">${city.masters} ${label.masters[lang] || label.masters.ru}</div>
            </div>
          `);
        }
      }
    });
  }, [lang]);

  return (
    <section className="section map-section">
      <div className="container">
        <div className="section-header" style={{ textAlign: "center" }}>
          <h2 className="section-title">{t(label.title)}</h2>
          <p className="section-subtitle">{t(label.sub)}</p>
        </div>
        <div className="map-leaflet-wrap">
          <div ref={mapRef} className="map-leaflet" />
        </div>
      </div>
    </section>
  );
}
