import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Applications() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchApplications = async () => {
      try {
        const response = await fetch(
          "https://smarthire-so60.onrender.com/api/applications/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (data.success) {
          setApplications(data.applications || []);
        }
      } catch (error) {
        console.error("Applications loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [token, navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const statusStyle = (status) => {
    const styles = {
      Applied: "bg-blue-100 text-blue-700",
      "Under Review": "bg-yellow-100 text-yellow-700",
      Shortlisted: "bg-green-100 text-green-700",
      Rejected: "bg-red-100 text-red-700",
      Selected: "bg-purple-100 text-purple-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-20 flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </h1>

        <button
          onClick={logout}
          className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100"
        >
          Logout
        </button>
      </nav>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 md:grid-cols-12">
        {/* Sidebar */}
        <aside className="md:col-span-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              Student Menu
            </h2>

            <div className="space-y-2">
              <Link
                to="/dashboard"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              >
                <span>🏠</span>
                Dashboard
              </Link>

              <Link
                to="/applications"
                className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 font-semibold text-blue-700"
              >
                <span>📋</span>
                My Applications
              </Link>
            </div>

            <hr className="my-5" />

            <p className="text-xs text-slate-400">SMART HIRE STUDENT PORTAL</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="md:col-span-9">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-800">
              My Applications
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Track and manage the status of your job applications.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-2xl font-bold text-blue-700">
                  {applications.length}
                </p>
                <p className="text-sm text-slate-600">Total Applications</p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-2xl font-bold text-green-700">
                  {
                    applications.filter(
                      (app) =>
                        app.status === "Shortlisted" ||
                        app.status === "Selected",
                    ).length
                  }
                </p>
                <p className="text-sm text-slate-600">Positive Responses</p>
              </div>

              <div className="rounded-lg bg-yellow-50 p-4">
                <p className="text-2xl font-bold text-yellow-700">
                  {
                    applications.filter((app) => app.status === "Under Review")
                      .length
                  }
                </p>
                <p className="text-sm text-slate-600">Under Review</p>
              </div>
              <div className="rounded-lg bg-red-50 p-4">
  <p className="text-2xl font-bold text-red-700">
    {applications.filter(
      (app) => app.status === "Rejected"
    ).length}
  </p>
  <p className="text-sm text-slate-600">
    Rejected Applications
  </p>
</div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              Application History
            </h3>

            {loading ? (
              <p className="mt-6 text-slate-500">Loading applications...</p>
            ) : applications.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-4xl">📄</p>
                <h3 className="mt-3 font-semibold text-slate-700">
                  No applications yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Explore jobs and apply to start your placement journey.
                </p>
                <Link
                  to="/dashboard"
                  className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  Explore Jobs
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {applications.map((application) => (
                  <div
                    key={application.application_id}
                    className="rounded-xl border border-slate-200 p-5 transition hover:shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          {application.job_title}
                        </h3>

                        <p className="mt-1 font-semibold text-blue-700">
                          {application.company_name}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyle(application.status)}`}
                      >
                        {application.status || "Applied"}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                      <span>📍 {application.location || "Not specified"}</span>
                      <span>💰 {application.salary || "Not disclosed"}</span>
                    </div>

                    <div className="mt-4 border-t pt-3 text-xs text-slate-400">
                      Applied on:{" "}
                      {new Date(application.applied_date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Applications;
