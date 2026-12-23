
import { useEffect, useState } from "react";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch("https://smarthire-so60.onrender.com/api/jobs");
        const data = await response.json();

        if (data.success) {
          setJobs(data.jobs);
        } else {
          setError("Unable to load jobs.");
        }
      } catch (err) {
        setError("Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </h1>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-bold text-slate-800">
          Explore Jobs
        </h1>
        <p className="mt-2 text-slate-500">
          Discover opportunities that match your skills and qualifications.
        </p>

        {loading ? (
          <p className="mt-10 text-slate-600">Loading jobs...</p>
        ) : error ? (
          <p className="mt-10 text-red-600">{error}</p>
        ) : jobs.length === 0 ? (
          <div className="mt-8 rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800">
              No jobs available yet
            </h2>
            <p className="mt-2 text-slate-500">
              New opportunities will appear here when companies post jobs.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <div
                key={job.job_id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <h2 className="text-xl font-bold text-slate-800">
                  {job.job_title}
                </h2>

                <p className="mt-1 font-medium text-blue-700">
                  {job.company_name}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
                  <span>📍 {job.location || "Not specified"}</span>
                  <span>💰 {job.salary || "Not disclosed"}</span>
                </div>

                <p className="mt-4 text-sm text-slate-600">
                  {job.description || "No description available."}
                </p>

                <p className="mt-4 text-sm text-slate-700">
                  <strong>Minimum CGPA:</strong> {job.min_cgpa}
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  <strong>Required skills:</strong>{" "}
                  {job.required_skills?.join(", ") || "Not specified"}
                </p>

                <button
                  className="mt-6 rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Jobs;
