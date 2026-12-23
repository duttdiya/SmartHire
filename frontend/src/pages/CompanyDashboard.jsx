import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function CompanyDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [activePage, setActivePage] = useState("dashboard");
  const [companyProfile, setCompanyProfile] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    totalJobs: 0,
    totalApplicants: 0,
    pending: 0,
    selected: 0,
    rejected: 0,
    averageApplicants: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [applicants, setApplicants] = useState([]);

  const [applicantSearch, setApplicantSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");

  const filteredApplicants = applicants.filter((applicant) => {
    const search = applicantSearch.toLowerCase().trim();

const matchesSearch =
  !search ||
  applicant.name?.toLowerCase().includes(search) ||
  applicant.email?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      applicant.status?.toLowerCase() === statusFilter.toLowerCase();

    const matchesBranch =
      branchFilter === "All" || applicant.branch === branchFilter;

    return matchesSearch && matchesStatus && matchesBranch;
  });

  const availableBranches = [
    ...new Set(applicants.map((applicant) => applicant.branch).filter(Boolean)),
  ];

  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicantsMessage, setApplicantsMessage] = useState("");
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
const [showOfferModal, setShowOfferModal] = useState(false);
const [selectedApplicant, setSelectedApplicant] = useState(null);
const [offerLoading, setOfferLoading] = useState(false);
const [offerMessage, setOfferMessage] = useState("");

const [offerDetails, setOfferDetails] = useState({
  designation: "",
  salary: "",
  joiningDate: "",
  message: "",
});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingJobId, setEditingJobId] = useState(null);
  const [job, setJob] = useState({
    job_title: "",
    description: "",
    min_cgpa: "",
    eligible_branches: "CSE, IT",
    graduation_year: "2027",
    required_skills: "",
    salary: "",
    location: "",
  });

  const companyName = companyProfile?.company_name || user.name || "Company";

  // Fetch company profile
  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const response = await fetch(
          "https://smarthire-so60.onrender.com/api/company/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setCompanyProfile(data.profile);
        }
      } catch (error) {
        console.error("Company profile error:", error);
      }
    };

    fetchCompanyProfile();
  }, [token]);

  // Fetch company jobs
  const fetchMyJobs = async () => {
    try {
      const response = await fetch(
        "https://smarthire-so60.onrender.com/api/company/my-jobs",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error("Fetch jobs error:", error);
    } finally {
      setJobsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);
  // FETCH COMPANY RECRUITMENT STATISTICS
  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (jobsLoading) return;

      try {
        setStatsLoading(true);

        const results = await Promise.all(
          jobs.map(async (item) => {
            const response = await fetch(
              `https://smarthire-so60.onrender.com/api/company/jobs/${item.job_id}/applicants`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              },
            );

            const data = await response.json();

            if (!response.ok) {
              throw new Error(
                data.message || "Unable to fetch applicant statistics",
              );
            }

            return data.applicants || [];
          }),
        );

        const allApplicants = results.flat();

        const selected = allApplicants.filter(
          (item) => item.status?.toLowerCase() === "selected",
        ).length;

        const rejected = allApplicants.filter(
          (item) => item.status?.toLowerCase() === "rejected",
        ).length;

        const pending = allApplicants.length - selected - rejected;

        setDashboardStats({
          totalJobs: jobs.length,
          totalApplicants: allApplicants.length,
          pending,
          selected,
          rejected,
          averageApplicants: jobs.length
            ? (allApplicants.length / jobs.length).toFixed(1)
            : "0.0",
        });
      } catch (error) {
        console.error("Dashboard statistics error:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
  }, [jobs, jobsLoading, token]);
  // Input changes
  const handleChange = (e) => {
    setJob({
      ...job,
      [e.target.name]: e.target.value,
    });
  };

  // Post new job

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const isEditing = editingJobId !== null;

      const response = await fetch(
        isEditing
          ? `https://smarthire-so60.onrender.com/api/company/jobs/${editingJobId}`
          : "https://smarthire-so60.onrender.com/api/company/jobs",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...job,
            min_cgpa: Number(job.min_cgpa),
            graduation_year: Number(job.graduation_year),
            eligible_branches: job.eligible_branches
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
            required_skills: job.required_skills
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save job.");
      }

      setMessage(
        isEditing ? "Job updated successfully!" : "Job posted successfully!",
      );

      setEditingJobId(null);
      setJob({
        job_title: "",
        description: "",
        min_cgpa: "",
        eligible_branches: "CSE, IT",
        graduation_year: "2027",
        required_skills: "",
        salary: "",
        location: "",
      });

      await fetchMyJobs();
      setActivePage("my-jobs");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setJob({
      job_title: item.job_title || "",
      description: item.description || "",
      min_cgpa: item.min_cgpa ?? "",
      eligible_branches: Array.isArray(item.eligible_branches)
        ? item.eligible_branches.join(", ")
        : "",
      graduation_year: item.graduation_year || "",
      required_skills: Array.isArray(item.required_skills)
        ? item.required_skills.join(", ")
        : "",
      salary: item.salary || "",
      location: item.location || "",
    });

    setEditingJobId(item.job_id);
    setMessage("");
    setActivePage("add-job");
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/company/jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete job.");
      }

      await fetchMyJobs();
      setMessage("Job deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const fetchApplicants = async (job) => {
    try {
      setSelectedJob(job);
      setApplicants([]);
      setApplicantsMessage("");
      setApplicantsLoading(true);

      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/company/jobs/${job.job_id}/applicants`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch applicants");
      }

      setApplicants(data.applicants || []);

      if (data.applicants.length === 0) {
        setApplicantsMessage("No students have applied for this job yet.");
      }
    } catch (error) {
      setApplicantsMessage(error.message);
    } finally {
      setApplicantsLoading(false);
    }
  };
  const handleApplicationStatus = async (applicationId, status) => {
    try {
      setStatusUpdatingId(applicationId);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/company/applications/${applicationId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to update application status");
        return;
      }

      setApplicants((prev) =>
        prev.map((item) =>
          item.application_id === applicationId
            ? { ...item, status: data.application.status }
            : item,
        ),
      );

      alert(data.message);
    } catch (error) {
      console.error("Status update error:", error);
      alert("Something went wrong");
    } finally {
      setStatusUpdatingId(null);
    }
  };

// SEND OFFER LETTER
const handleSendOffer = async (e) => {
  e.preventDefault();

  if (!selectedApplicant) return;

  try {
    setOfferLoading(true);
    setOfferMessage("");

    const response = await fetch(
      `https://smarthire-so60.onrender.com/api/company/applications/${selectedApplicant.application_id}/send-offer`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(offerDetails),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to send offer letter");
    }

    // Update applicant status on screen
    setApplicants((prev) =>
      prev.map((item) =>
        item.application_id === selectedApplicant.application_id
          ? { ...item, status: "Selected" }
          : item
      )
    );

    setShowOfferModal(false);
    setSelectedApplicant(null);

    setOfferDetails({
      designation: "",
      salary: "",
      joiningDate: "",
      message: "",
    });

    setApplicantsMessage("Offer letter successfully sent to the student's email!");

  } catch (error) {
    setOfferMessage(error.message);
  } finally {
    setOfferLoading(false);
  }
};

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "add-job", label: "Add Job", icon: "+" },
    { id: "my-jobs", label: "My Jobs", icon: "▤" },
    { id: "applicants", label: "Applicants", icon: "♙" },
  ];

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

  return (
    <>
    <div className="min-h-screen bg-[#eef2f8]">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="hidden w-[270px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-7 text-slate-800 shadow-[8px_0_30px_rgba(15,23,42,0.03)] md:flex">
          <h1 className="text-[25px] font-extrabold tracking-tight">
            SmartHire<span className="text-orange-400">.</span>
          </h1>

          {/* Company profile */}
          <div className="mt-10 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xl font-bold shadow-lg shadow-blue-950/30">
              {companyName.charAt(0).toUpperCase()}
            </div>

            <p className="mt-3 truncate font-semibold">{companyName}</p>

            <p className="mt-1 text-xs font-medium text-slate-500">Company Account</p>
          </div>

          <p className="mb-3 mt-9 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Recruitment
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setMessage("");
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ${
                  activePage === item.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <span className="w-5 text-center text-lg">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <button
            onClick={logout}
            className="mt-auto rounded-xl border border-rose-100 px-4 py-3 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            ↪ Logout
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          {/* TOP HEADER */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-5 shadow-[0_4px_18px_rgba(15,23,42,0.035)] md:px-9">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                {activePage === "dashboard" && "Company Dashboard"}
                {activePage === "add-job" && "Post a New Job"}
                {activePage === "my-jobs" && "My Job Listings"}
                {activePage === "applicants" && "Applicants"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Welcome back, {companyName}
              </p>
            </div>

            <button
              onClick={logout}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 md:hidden"
            >
              Logout
            </button>
          </header>

          {/* MOBILE NAVIGATION */}
          <div className="sticky top-[73px] z-20 flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setMessage("");
                }}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activePage === item.id
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          <div className="mx-auto w-full max-w-[1600px] p-5 md:p-8 xl:p-10">
            {/* DASHBOARD PAGE */}
            {activePage === "dashboard" && (
              <>
                <div className="relative mb-8 overflow-hidden rounded-[28px] bg-gradient-to-r from-[#10234b] via-[#17418a] to-[#2563eb] px-7 py-8 text-white shadow-xl shadow-blue-900/10 md:px-9 md:py-10">
                  <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />
                  <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-blue-300/10 blur-2xl" />
                  <div className="relative z-10 max-w-2xl">
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Recruitment workspace
                    </span>
                    <h2 className="mt-4 text-2xl font-extrabold tracking-tight md:text-3xl">
                      Welcome back, {companyName}.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
                      Your hiring overview is ready. Track applications, review skill matches and connect with the right candidates.
                    </p>
                    <button
                      onClick={() => setActivePage("add-job")}
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      <span className="text-lg leading-none">+</span> Post a new opportunity
                    </button>
                  </div>
                </div>

                {/* STATISTICS */}

                {/* ADVANCED RECRUITMENT STATISTICS */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {/* TOTAL JOBS */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Jobs Posted
                      </p>
                      <span className="rounded-xl bg-blue-50 p-3 text-xl">
                        💼
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-slate-800">
                      {jobsLoading || statsLoading
                        ? "..."
                        : dashboardStats.totalJobs}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Total published jobs
                    </p>
                  </div>

                  {/* TOTAL APPLICANTS */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Total Applicants
                      </p>
                      <span className="rounded-xl bg-purple-50 p-3 text-xl">
                        👥
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-slate-800">
                      {statsLoading ? "..." : dashboardStats.totalApplicants}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Applications received
                    </p>
                  </div>

                  {/* PENDING */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Pending Applications
                      </p>
                      <span className="rounded-xl bg-amber-50 p-3 text-xl">
                        ⏳
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-amber-600">
                      {statsLoading ? "..." : dashboardStats.pending}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Awaiting your decision
                    </p>
                  </div>

                  {/* SELECTED */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Selected Candidates
                      </p>
                      <span className="rounded-xl bg-green-50 p-3 text-xl">
                        🎉
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-green-600">
                      {statsLoading ? "..." : dashboardStats.selected}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Successfully selected
                    </p>
                  </div>

                  {/* REJECTED */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Rejected Applications
                      </p>
                      <span className="rounded-xl bg-red-50 p-3 text-xl">
                        📋
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-red-600">
                      {statsLoading ? "..." : dashboardStats.rejected}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Rejected applications
                    </p>
                  </div>

                  {/* AVERAGE */}
                  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.045)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.12)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-blue-500 before:to-cyan-400">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-500">
                        Average Applicants
                      </p>
                      <span className="rounded-xl bg-cyan-50 p-3 text-xl">
                        📊
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-cyan-700">
                      {statsLoading ? "..." : dashboardStats.averageApplicants}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Applications per job
                    </p>
                  </div>
                </div>

                {/* APPLICATION ANALYTICS */}
                <div className="mt-6 rounded-[26px] border border-slate-200/80 bg-white p-6 shadow-[0_10px_32px_rgba(15,23,42,0.045)] md:p-8">
                  <h2 className="text-xl font-bold text-gray-800 mb-2">
                    Application Analytics
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    Overview of candidate application statuses
                  </p>

                  {(() => {
                    const total = dashboardStats.totalApplicants || 0;

                    const statuses = [
                      {
                        label: "Pending",
                        count: dashboardStats.pending,
                        color: "bg-yellow-500",
                      },
                      {
                        label: "Selected",
                        count: dashboardStats.selected,
                        color: "bg-green-500",
                      },
                      {
                        label: "Rejected",
                        count: dashboardStats.rejected,
                        color: "bg-red-500",
                      },
                    ];

                    return (
                      <div className="space-y-6">
                        {statuses.map((item) => {
                          const percentage = total
                            ? (item.count / total) * 100
                            : 0;

                          return (
                            <div key={item.label}>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">
                                  {item.label}
                                </span>
                                <span className="text-sm font-bold text-gray-800">
                                  {item.count} ({percentage.toFixed(1)}%)
                                </span>
                              </div>

                              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={`${item.color} h-full rounded-full transition-all duration-500`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* ADD JOB BANNER */}
                <div className="mt-8 overflow-hidden rounded-[26px] border border-blue-100 bg-gradient-to-br from-white via-blue-50/70 to-indigo-100/70 p-7 shadow-[0_10px_30px_rgba(37,99,235,0.06)] md:p-9">
                  <div className="max-w-2xl">
                    <span className="text-sm font-semibold text-blue-600">
                      RECRUITMENT
                    </span>

                    <h3 className="mt-3 text-2xl font-bold text-slate-800">
                      Start hiring with SmartHire
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Publish job opportunities, define eligibility requirements
                      and connect with qualified students.
                    </p>

                    <button
                      onClick={() => setActivePage("add-job")}
                      className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20"
                    >
                      + Add New Job
                    </button>
                  </div>
                </div>

                {/* RECENT JOBS */}
                <div className="mt-9">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-bold tracking-tight text-slate-900">
                      Recently Posted Jobs
                    </h3>

                    <button
                      onClick={() => setActivePage("my-jobs")}
                      className="text-sm font-semibold text-blue-600 hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  {jobs.slice(0, 2).map((item) => (
                    <div
                      key={item.job_id}
                      className="mb-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                    >
                      <h4 className="font-semibold text-slate-800">
                        {item.job_title}
                      </h4>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.location || "Location not specified"} ·{" "}
                        {item.salary || "Salary not specified"}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ADD JOB PAGE */}
            {activePage === "add-job" && (
              <div className="mx-auto max-w-4xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.07)] md:p-9">
                <div className="mb-7">
                  <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                    {editingJobId ? "Update Job Details" : "Job Details"}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Enter the details of the opportunity you want to publish.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Job Title
                    </label>

                    <input
                      name="job_title"
                      value={job.job_title}
                      onChange={handleChange}
                      required
                      placeholder="Java Backend Developer"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700">
                      Job Description
                    </label>

                    <textarea
                      name="description"
                      value={job.description}
                      onChange={handleChange}
                      required
                      rows="4"
                      placeholder="Describe responsibilities and requirements..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Minimum CGPA
                      </label>

                      <input
                        name="min_cgpa"
                        type="number"
                        min="0"
                        max="10"
                        step="0.01"
                        value={job.min_cgpa}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Graduation Year
                      </label>

                      <input
                        name="graduation_year"
                        type="number"
                        value={job.graduation_year}
                        onChange={handleChange}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Eligible Branches
                      </label>

                      <input
                        name="eligible_branches"
                        value={job.eligible_branches}
                        onChange={handleChange}
                        placeholder="CSE, IT, ECE"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Required Skills
                      </label>

                      <input
                        name="required_skills"
                        value={job.required_skills}
                        onChange={handleChange}
                        placeholder="Java, SQL, React"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Salary
                      </label>

                      <input
                        name="salary"
                        value={job.salary}
                        onChange={handleChange}
                        placeholder="6 LPA"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700">
                        Location
                      </label>

                      <input
                        name="location"
                        value={job.location}
                        onChange={handleChange}
                        placeholder="Noida"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {message && (
                    <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                      {message}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 pt-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loading
                        ? "Saving..."
                        : editingJobId
                          ? "Update Job"
                          : "Publish Job"}{" "}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("dashboard");
                        setMessage("");
                      }}
                      className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* MY JOBS PAGE */}
            {activePage === "my-jobs" && (
              <div>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
                      My Job Listings
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Manage the opportunities posted by your company.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActivePage("add-job");
                      setMessage("");
                    }}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20"
                  >
                    + Add New Job
                  </button>
                </div>

                {jobsLoading ? (
                  <p className="py-10 text-center text-slate-500">
                    Loading jobs...
                  </p>
                ) : jobs.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                    <h3 className="text-lg font-bold tracking-tight text-slate-900">
                      No jobs posted yet
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Start recruiting by publishing your first job.
                    </p>

                    <button
                      onClick={() => setActivePage("add-job")}
                      className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                    >
                      + Add Job
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-5 xl:grid-cols-2">
                    {jobs.map((item) => (
                      <div
                        key={item.job_id}
                        className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.045)] transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.10)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold tracking-tight text-slate-900">
                              {item.job_title}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              {companyName}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            Posted
                          </span>
                        </div>

                        <p className="mt-5 text-sm leading-6 text-slate-600">
                          {item.description}
                        </p>

                        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-slate-100 pt-5 text-sm">
                          <div>
                            <p className="text-xs text-slate-400">Salary</p>
                            <p className="mt-1 font-medium text-slate-700">
                              {item.salary || "Not specified"}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400">Location</p>
                            <p className="mt-1 font-medium text-slate-700">
                              {item.location || "Not specified"}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400">
                              Minimum CGPA
                            </p>
                            <p className="mt-1 font-medium text-slate-700">
                              {item.min_cgpa}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400">
                              Graduation Year
                            </p>
                            <p className="mt-1 font-medium text-slate-700">
                              {item.graduation_year}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 border-t border-slate-100 pt-4">
                          <p className="text-xs font-semibold text-slate-500">
                            REQUIRED SKILLS
                          </p>

                          <p className="mt-2 text-sm text-slate-600">
                            {Array.isArray(item.required_skills)
                              ? item.required_skills.join(" · ")
                              : "Not specified"}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                          <button
                            onClick={() => handleEdit(item)}
                            className="rounded-lg bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            ✏️ Edit Job
                          </button>

                          <button
                            onClick={() => handleDelete(item.job_id)}
                            className="rounded-lg bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                          >
                            🗑 Delete Job
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* APPLICANTS PAGE */}

            {activePage === "applicants" && (
              <div className="space-y-6">
                {!selectedJob ? (
                  <>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Applicants
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Select a job to view students who applied.
                      </p>
                    </div>



                    {jobs.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                        No jobs posted yet.
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        {jobs.map((job) => (
                          <div
                            key={job.job_id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:flex-row sm:items-center"
                          >
                            <div>
                              <h3 className="font-semibold text-gray-800">
                                {job.job_title}
                              </h3>
                              <p className="mt-1 text-sm text-gray-500">
                                {job.location || "Location not specified"}
                                {job.salary ? ` • ${job.salary}` : ""}
                              </p>
                            </div>

                            <button
                              onClick={() => fetchApplicants(job)}
                              className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20"
                            >
                              View Applicants
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                          Applicants
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                          Applicants for {selectedJob.job_title}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Sorted by skill match percentage
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedJob(null);
                          setApplicants([]);
                          setApplicantsMessage("");
                        }}
                        className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Back to Jobs
                      </button>
                    </div>

{/* APPLICANT SEARCH AND FILTERS */}
<div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <input
      type="text"
      placeholder="Search by name or email..."
      value={applicantSearch}
      onChange={(e) => setApplicantSearch(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
    />

    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
    >
      <option value="All">All Statuses</option>
      <option value="Pending">Pending</option>
      <option value="Selected">Selected</option>
      <option value="Rejected">Rejected</option>
    </select>

    <select
      value={branchFilter}
      onChange={(e) => setBranchFilter(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
    >
      <option value="All">All Branches</option>
      {availableBranches.map((branch) => (
        <option key={branch} value={branch}>
          {branch}
        </option>
      ))}
    </select>
  </div>

  <div className="mt-3 text-sm text-gray-500">
    Showing {filteredApplicants.length} of {applicants.length} applicants
  </div>
</div>

                    {applicantsLoading ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                        Loading applicants...
                      </div>
                    ) : applicantsMessage ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                        {applicantsMessage}
                      </div>
                    ) : (
                      <div className="space-y-4">
{filteredApplicants.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl">⌕</div>
                              <h3 className="mt-4 font-bold text-slate-800">No matching applicants</h3>
                              <p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p>
                            </div>
                          ) : filteredApplicants.map((applicant) => (
                            <div
                              key={applicant.application_id}
                            className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_12px_34px_rgba(15,23,42,0.055)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_18px_40px_rgba(37,99,235,0.10)] md:p-7"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div>
                                <h3 className="text-lg font-bold text-gray-800">
                                  {applicant.name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                  {applicant.email}
                                </p>
                              </div>

                              <div className="min-w-[125px] rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-center">
                                <p className="text-2xl font-extrabold text-blue-700">
                                  {applicant.match_percentage}%
                                </p>
                                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
                                  Skill match
                                </p>
                                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-100">
                                  <div
                                    className="h-full rounded-full bg-blue-600"
                                    style={{ width: `${Math.min(100, Math.max(0, Number(applicant.match_percentage) || 0))}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                              <div>
                                <p className="text-gray-400">University ID</p>
                                <p className="font-medium text-gray-700">
                                  {applicant.university_id || "—"}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400">Branch</p>
                                <p className="font-medium text-gray-700">
                                  {applicant.branch || "—"}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400">CGPA</p>
                                <p className="font-medium text-gray-700">
                                  {applicant.cgpa ?? "—"}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400">Graduation Year</p>
                                <p className="font-medium text-gray-700">
                                  {applicant.graduation_year || "—"}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4">
                              <p className="text-sm font-semibold text-gray-700">
                                College
                              </p>
                              <p className="text-sm text-gray-500">
                                {applicant.college_name || "—"}
                              </p>
                            </div>

                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                              <div>
                                <p className="mb-2 text-sm font-semibold text-green-700">
                                  Matched Skills
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {applicant.matched_skills?.length ? (
                                    applicant.matched_skills.map((skill) => (
                                      <span
                                        key={skill}
                                        className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-700"
                                      >
                                        {skill}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-sm text-gray-400">
                                      None
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div>
                                <p className="mb-2 text-sm font-semibold text-red-600">
                                  Missing Skills
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {applicant.missing_skills?.length ? (
                                    applicant.missing_skills.map((skill) => (
                                      <span
                                        key={skill}
                                        className="rounded-full bg-red-50 px-3 py-1 text-xs text-red-600"
                                      >
                                        {skill}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-sm text-gray-400">
                                      None
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                              <div>
                                <span className="text-sm text-gray-500">
                                  Application Status:{" "}
                                  <span className="font-semibold text-gray-700">
                                    {applicant.status || "Pending"}
                                  </span>
                                </span>

                                {(!applicant.status ||
                                  ["pending", "applied"].includes(
                                    applicant.status.toLowerCase(),
                                  )) && (
                                  <div className="flex gap-3 mt-3">
                                    <button
  onClick={() => {
    setSelectedApplicant(applicant);

    setOfferDetails({
      designation: selectedJob?.job_title || "",
      salary: "",
      joiningDate: "",
      message: "",
    });

    setOfferMessage("");
    setShowOfferModal(true);
  }}
  className="rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20"
>
  Send Offer
</button>

                                    <button
                                      onClick={() =>
                                        handleApplicationStatus(
                                          applicant.application_id,
                                          "Rejected",
                                        )
                                      }
                                      disabled={
                                        statusUpdatingId ===
                                        applicant.application_id
                                      }
                                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
    {showOfferModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
        <div className="my-8 w-full max-w-lg rounded-[28px] border border-white/70 bg-white p-7 shadow-2xl shadow-slate-950/25 md:p-8">

          <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Send Offer Letter
          </h2>

          <p className="mb-5 text-sm text-slate-500">
            Enter the offer details for the selected applicant.
          </p>

          <div className="space-y-4">

            <div>
              <label className="mb-1 block text-sm font-medium">
                Applicant Name
              </label>
              <input
                type="text"
                value={selectedApplicant?.name || ""}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 p-3 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                value={selectedApplicant?.email || ""}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 p-3 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Designation
              </label>
              <input
                type="text"
                name="designation"
                value={offerDetails.designation}
                onChange={(e) =>
                  setOfferDetails({
                    ...offerDetails,
                    designation: e.target.value,
                  })
                }
                placeholder="e.g. Software Engineer"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Salary Package
              </label>
              <input
                type="text"
                name="salary"
                value={offerDetails.salary}
                onChange={(e) =>
                  setOfferDetails({
                    ...offerDetails,
                    salary: e.target.value,
                  })
                }
                placeholder="e.g. 6 LPA"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Joining Date
              </label>
              <input
                type="date"
                value={offerDetails.joiningDate}
                onChange={(e) =>
                  setOfferDetails({
                    ...offerDetails,
                    joiningDate: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Additional Message
              </label>
              <textarea
                rows="3"
                value={offerDetails.message}
                onChange={(e) =>
                  setOfferDetails({
                    ...offerDetails,
                    message: e.target.value,
                  })
                }
                placeholder="Enter any additional information..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

          </div>

          {offerMessage && (
            <p className="mt-3 text-sm text-red-600">
              {offerMessage}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">

            <button
              onClick={() => {
                setShowOfferModal(false);
                setOfferMessage("");
              }}
              className="rounded-lg border px-5 py-2 text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              onClick={handleSendOffer}
              disabled={offerLoading}
              className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {offerLoading ? "Sending..." : "Send Offer"}
            </button>

          </div>

        </div>
      </div>
    )}
    </>
  );
}

export default CompanyDashboard;
 

  