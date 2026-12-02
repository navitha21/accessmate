import { supabase } from "./supabaseClient";
import { useState, useEffect } from "react";
import "./App.css";
import MapView from "./MapView";

function App() {
  const [page, setPage] = useState("Dashboard");
  const [issue, setIssue] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [reports, setReports] = useState([]);
  const [preview, setPreview] = useState("");
  const [analysis, setAnalysis] = useState("");

  useEffect(() => {
    async function fetchReports() {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching reports:", error);
        return;
      }

      setReports(data || []);
    }

    fetchReports();
  }, []);

  async function submitReport(e) {
    e.preventDefault();

    if (!issue || !location.trim()) {
      alert("Please fill in all details");
      return;
    }

    const { data, error } = await supabase
      .from("reports")
      .insert([
        {
          issue: issue,
          location: location,
          latitude: latitude,
          longitude: longitude,
          status: "Pending"
        }
      ])
      .select()
      .single();

    if (error) {
      alert("Error saving report: " + error.message);
      return;
    }

    setReports((prev) => [...prev, data]);
    setIssue("");
    setLocation("");
    setLatitude(null);
    setLongitude(null);

    alert("Report saved successfully!");
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      alert("Location is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);

        alert("Location selected successfully!");
      },
      () => {
        alert("Unable to get location. Please allow location access.");
      }
    );
  }

  function analyzeImage() {
    if (!preview) {
      alert("Please upload an image first!");
      return;
    }

    setAnalysis(
      "Possible accessibility barrier detected. Please check whether the pathway or ramp is blocked. Human verification is recommended."
    );
  }

  async function updateReportStatus(id, newStatus) {
    const { error } = await supabase
      .from("reports")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      alert("Could not update status: " + error.message);
      return;
    }

    setReports((prev) =>
      prev.map((report) =>
        report.id === id
          ? { ...report, status: newStatus }
          : report
      )
    );
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>♿ ACCESSMATE</h2>
        <p>Accessibility for everyone</p>

        <button onClick={() => setPage("Dashboard")}>
          Dashboard
        </button>

        <button onClick={() => setPage("Smart Map")}>
          Smart Map
        </button>

        <button onClick={() => setPage("Report Issue")}>
          Report Issue
        </button>

        <button onClick={() => setPage("AI Scanner")}>
          AI Scanner
        </button>
      </aside>

      <main className="main">

        <h1>{page}</h1>

        {/* DASHBOARD */}
        {page === "Dashboard" && (
          <div>
            <h2>Welcome to ACCESSMATE!</h2>

            <p>
              Discover accessible places and help create
              an inclusive world.
            </p>

            <div className="dashboard-stats">

              <div className="stat-card">
                <h3>{reports.length}</h3>
                <p>Total Reports</p>
              </div>

              <div className="stat-card">
                <h3>
                  {reports.filter(r => r.status === "Pending").length}
                </h3>
                <p>Pending Reports</p>
              </div>

              <div className="stat-card">
                <h3>
                  {reports.filter(r => r.status === "Resolved").length}
                </h3>
                <p>Resolved Reports</p>
              </div>

              <div className="stat-card">
                <h3>
                  {reports.length === 0
                    ? 0
                    : Math.round(
                        (reports.filter(r => r.status === "Resolved").length /
                          reports.length) * 100
                      )}%
                </h3>
                <p>Resolution Rate</p>
              </div>

            </div>
          </div>
        )}

        {/* SMART MAP */}
        {page === "Smart Map" && (
          <div>
            <h2>Smart Accessibility Map</h2>
            <p>Explore locations around Bengaluru.</p>
            <MapView />
          </div>
        )}

        {/* REPORT ISSUE */}
        {page === "Report Issue" && (
          <div>
            <h2>Report an Accessibility Issue</h2>

            <p>
              Help others by reporting accessibility barriers.
            </p>

            <form className="report-form" onSubmit={submitReport}>

              <label>Type of Issue</label>

              <select
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
              >
                <option value="">Select an issue</option>
                <option value="Broken Lift">Broken Lift</option>
                <option value="Missing Ramp">Missing Ramp</option>
                <option value="Blocked Pathway">Blocked Pathway</option>
                <option value="Inaccessible Washroom">
                  Inaccessible Washroom
                </option>
                <option value="Other">Other</option>
              </select>

              <label>Location</label>

              <input
                type="text"
                placeholder="Enter location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />

              <button
                type="button"
                onClick={getCurrentLocation}
              >
                📍 Use My Current Location
              </button>

              {latitude !== null && longitude !== null && (
                <p>Location coordinates selected successfully!</p>
              )}

              <button type="submit" className="submit-btn">
                Submit Report
              </button>

            </form>

            <h3>Submitted Reports</h3>

            {reports.map((report) => (
              <div className="report-item" key={report.id}>

                <strong>{report.issue}</strong>

                <p>Location: {report.location}</p>

                <select
                  value={report.status}
                  onChange={(e) =>
                    updateReportStatus(report.id, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Resolved">Resolved</option>
                </select>

              </div>
            ))}
          </div>
        )}

        {/* AI SCANNER */}
        {page === "AI Scanner" && (
          <div>
            <h2>AI Accessibility Scanner</h2>

            <p>
              Upload a photo to check for possible accessibility barriers.
            </p>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];

                if (file) {
                  setPreview(URL.createObjectURL(file));
                  setAnalysis("");
                }
              }}
            />

            {preview && (
              <img
                src={preview}
                alt="Uploaded preview"
                style={{
                  width: "300px",
                  marginTop: "20px"
                }}
              />
            )}

            <br />

            <button type="button" onClick={analyzeImage}>
              Analyze Image
            </button>

            {analysis && (
              <div>
                <h3>Analysis Result</h3>
                <p>{analysis}</p>
              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
}

export default App;