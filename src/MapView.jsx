import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function MapView() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReports() {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading reports:", error);
      } else {
        setReports(data || []);
      }

      setLoading(false);
    }

    fetchReports();
  }, []);

  const locations = [
    {
      name: "Bengaluru City",
      position: [12.9716, 77.5946],
      description: "Sample location. Accessibility not verified."
    },
    {
      name: "Cubbon Park",
      position: [12.9763, 77.5929],
      description: "Sample location. Check accessibility before visiting."
    },
    {
      name: "Vidhana Soudha",
      position: [12.9796, 77.5907],
      description: "Sample location. Accessibility not verified."
    }
  ];

  return (
    <div>
      <h2>Smart Accessibility Map</h2>

      <div style={{ height: "500px", width: "100%" }}>
        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {locations.map((place, index) => (
            <Marker key={index} position={place.position}>
              <Popup>
                <strong>{place.name}</strong>
                <p>{place.description}</p>
              </Popup>
            </Marker>
          ))}
          {locations.map((place, index) => (
  <Marker key={index} position={place.position}>
    <Popup>
      <strong>{place.name}</strong>
      <p>{place.description}</p>
    </Popup>
  </Marker>
))}

{/* Add community report markers */}
{reports
  .filter(
    (report) =>
      report.latitude !== null &&
      report.longitude !== null
  )
  .map((report) => (
    <Marker
      key={report.id}
      position={[report.latitude, report.longitude]}
    >
      <Popup>
        <strong>{report.issue}</strong>
        <p>Location: {report.location}</p>
        <p>Status: {report.status}</p>
      </Popup>
    </Marker>
  ))}
        </MapContainer>
      </div>

      <h2>Community Reports</h2>

      {loading && <p>Loading reports...</p>}

      {!loading && reports.length === 0 && (
        <p>No reports submitted yet.</p>
      )}

      {reports.map((report) => (
        <div
          key={report.id}
          style={{
            padding: "12px",
            margin: "10px 0",
            border: "1px solid #ccc",
            borderRadius: "8px"
          }}
        >
          <strong>{report.issue}</strong>
          <p>Location: {report.location}</p>
          <p>Status: {report.status}</p>
        </div>
      ))}
    </div>
  );
}

export default MapView;