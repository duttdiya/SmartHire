
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingJob, setRemovingJob] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const loadSavedJobs = async () => {
      try {
        const response = await fetch(
          "https://smarthire-so60.onrender.com/api/saved-jobs/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (data.success) {
          setSavedJobs(data.savedJobs || []);
        }
      } catch (error) {
        console.error("Error loading saved jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSavedJobs();
  }, [token, navigate]);

  const handleRemove = async (jobId) => {
    try {
      setRemovingJob(jobId);

      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/saved-jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setSavedJobs((previous) =>
          previous.filter((job) => job.job_id !== jobId)
        );
      } else {
        alert(data.message || "Unable to remove saved job.");
      }
    } catch (error) {
      console.error("Remove saved job error:", error);
      alert("Unable to remove saved job.");
    } finally {
      setRemovingJob(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 font-medium text-slate-600">
            Loading your saved jobs...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-extrabold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </h1>

        <button
          onClick={() => navigate("/dashboard")}
          className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          ← Dashboard
        </button>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-8 text-white shadow-lg md:p-10">
          <div className="relative z-10">
            <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium">
              Your Career Collection
            </span>

            <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">
              My Saved Jobs
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
              Keep track of opportunities that interest you.
              Your bookmarked jobs are always available here.
            </p>

            <div className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white/15 px-5 py-3 backdrop-blur-sm">
              <span className="text-3xl">★</span>
              <div>
                <p className="text-2xl font-bold">
                  {savedJobs.length}
                </p>
                <p className="text-xs text-blue-100">
                  Saved Opportunities
                </p>
              </div>
            </div>
          </div>

          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/10" />
        </div>

        {/* Section Heading */}
        <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Your Bookmarked Opportunities
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Review and manage the jobs you have saved.
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {savedJobs.length} Jobs
          </span>
        </div>

        {/* Empty State */}
        {savedJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
              ☆
            </div>

            <h3 className="mt-6 text-xl font-bold text-slate-800">
              No Saved Jobs Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              You haven't bookmarked any opportunities.
              Explore recommended jobs and save the ones
              that match your career goals.
            </p>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-7 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Explore Jobs →
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {savedJobs.map((job) => (
              <article
                key={job.saved_job_id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                {/* Company and Bookmark */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-700">
                      {(job.company_name || "C").charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate font-bold text-slate-800">
                        {job.company_name || "Company"}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Saved Opportunity
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemove(job.job_id)}
                    disabled={removingJob === job.job_id}
                    title="Remove saved job"
                    className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {removingJob === job.job_id
                      ? "Removing..."
                      : "★ Saved"}
                  </button>
                </div>

                {/* Job Details */}
                <div className="mt-6">
                  <h3 className="text-xl font-bold text-slate-800 transition group-hover:text-blue-700">
                    {job.job_title || job.title || "Job Opportunity"}
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
                    <span className="rounded-lg bg-slate-50 px-3 py-2">
                      📍 {job.location || "Not specified"}
                    </span>

                    <span className="rounded-lg bg-slate-50 px-3 py-2">
                      💰 {job.salary || "Not disclosed"}
                    </span>
                  </div>

                  {job.description && (
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {job.description.length > 150
                        ? `${job.description.substring(0, 150)}...`
                        : job.description}
                    </p>
                  )}

                  {/* Required Skills */}
                  <div className="mt-5">
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      Required Skills
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {(job.required_skills || []).length > 0 ? (
                        job.required_skills.map((skill, index) => (
                          <span
                            key={index}
                            className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">
                          Skills not specified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs text-slate-400">
                    Min. CGPA: {job.min_cgpa ?? "Not specified"}
                  </span>

                  <button
                    onClick={() => navigate("/dashboard")}
                    className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
                  >
                    View Opportunities →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t bg-white px-6 py-6 text-center">
        <p className="text-sm font-semibold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Connecting Talent with Opportunity.
        </p>
      </footer>
    </div>
  );
}

export default SavedJobs;
