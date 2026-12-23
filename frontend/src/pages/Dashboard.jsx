import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [isUpdatingResume, setIsUpdatingResume] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState("");
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
const [savingJob, setSavingJob] = useState(null);
const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);
const unreadCount = notifications.filter(
  (notification) => !notification.is_read
).length;
  const [applyingJob, setApplyingJob] = useState(null);
  const [applicationMessage, setApplicationMessage] = useState("");
  // Edit Profile states
const [isEditingProfile, setIsEditingProfile] = useState(false);
const [profileSaving, setProfileSaving] = useState(false);
const [profileEditMessage, setProfileEditMessage] = useState("");
const [skillsInput, setSkillsInput] = useState("");

const [editProfileData, setEditProfileData] = useState({
  name: "",
  email: "",
  university_id: "",
  branch: "",
  cgpa: "",
  graduation_year: "",
  skills: [],
});
  const token = localStorage.getItem("token");
useEffect(() => {
  if (!token) return;

  const socket = io("https://smarthire-so60.onrender.com", {
    auth: {
      token: token,
    },
  });

  socket.on("connect", () => {
    console.log("Connected to SmartHire real-time server:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
  });

  socket.on("application_status_updated", (updatedApplication) => {
    setApplications((previousApplications) =>
      previousApplications.map((application) =>
        application.application_id === updatedApplication.application_id
          ? { ...application, status: updatedApplication.status }
          : application
      )
    );
  });
  // Listen for new notifications
socket.on("new_notification", (newNotification) => {
  setNotifications((previous) => [
    newNotification,
    ...previous,
  ]);
});
socket.on("jobs_changed", async () => {
  try {
    const response = await fetch(
      "https://smarthire-so60.onrender.com/api/matches/me",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (data.success) {
      setJobs(data.matches || []);
    }
  } catch (error) {
    console.error("Refreshing jobs error:", error);
  }
});
  return () => {
    socket.disconnect();
  };
}, [token]);
useEffect(() => {
  if (!token) {
    navigate("/login");
    return;
  }

  const loadDashboard = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [
        profileResponse,
        jobsResponse,
        applicationsResponse,
          savedJobsResponse,
            notificationsResponse,
      ] = await Promise.all([
        fetch("https://smarthire-so60.onrender.com/api/auth/profile", { headers }),
        fetch("https://smarthire-so60.onrender.com/api/matches/me", { headers }),
        fetch("https://smarthire-so60.onrender.com/api/applications/my", { headers }),
        fetch("https://smarthire-so60.onrender.com/api/saved-jobs/my", { headers }),
        fetch("https://smarthire-so60.onrender.com/api/notifications/my", {
  headers,
}),
      ]);

      const profileData = await profileResponse.json();
      const jobsData = await jobsResponse.json();
      const applicationsData = await applicationsResponse.json();

     if (profileData.success) {
  setProfile(profileData.profile);

  // Refresh job matches using updated skills
  const jobsResponse = await fetch(
    "https://smarthire-so60.onrender.com/api/matches/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const jobsData = await jobsResponse.json();

 if (jobsData.success) {
  console.log("Refreshed job matches:", jobsData.matches);
  setJobs(jobsData.matches || []);
}
}

      if (jobsData.success) {
        setJobs(jobsData.matches || []);
      }

      if (applicationsData.success) {
        setApplications(applicationsData.applications || []);
        const savedJobsData = await savedJobsResponse.json();
const notificationsData = await notificationsResponse.json();

if (notificationsData.success) {
  setNotifications(notificationsData.notifications || []);
}
if (savedJobsData.success) {
  setSavedJobs(savedJobsData.savedJobs || []);
}
      }

    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  loadDashboard();

}, [token, navigate]);
const handleEditProfile = () => {
  setEditProfileData({
    name: profile?.name || "",
    email: profile?.email || "",
    university_id: profile?.university_id || "",
    branch: profile?.branch || "",
    cgpa: profile?.cgpa ?? "",
    graduation_year: profile?.graduation_year ?? "",
    skills: profile?.skills || [],
  });

  setSkillsInput((profile?.skills || []).join(", "));
  setProfileEditMessage("");
  setIsEditingProfile(true);
};
const handleProfileSave = async (e) => {
  e.preventDefault();

  try {
    setProfileSaving(true);
    setProfileEditMessage("");

    const response = await fetch(
      "https://smarthire-so60.onrender.com/api/auth/profile",
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...editProfileData,
          skills: skillsInput
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        }),
      }
    );

    const data = await response.json();
console.log("Profile update response:", data);
console.log("Skills being submitted:", skillsInput);
    if (!data.success) {
      setProfileEditMessage(data.message || "Profile update failed.");
      return;
    }

    const profileResponse = await fetch(
      "https://smarthire-so60.onrender.com/api/auth/profile",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const profileData = await profileResponse.json();
console.log("Profile after saving:", profileData.profile?.skills);
    if (profileData.success) {
      setProfile(profileData.profile);
    }

    setProfileEditMessage("Profile updated successfully!");
    setIsEditingProfile(false);

  } catch (error) {
    console.error("Profile update error:", error);
    setProfileEditMessage("Unable to update profile.");
  } finally {
    setProfileSaving(false);
  }
};
  const handleResumeUpload = async () => {
    if (!resume) {
      setResumeMessage("Please select a PDF file first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);

    try {
      setUploading(true);
      setResumeMessage("");

      const response = await fetch("https://smarthire-so60.onrender.com/api/resume/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
  setResumeMessage("Resume uploaded successfully!");
  setResumeUrl(data.resume_url);
  setResume(null);
  setIsUpdatingResume(false);
} else {
        setResumeMessage(data.message || "Upload failed.");
      }
    } catch (error) {
      setResumeMessage("Unable to upload resume.");
    } finally {
      setUploading(false);
    }
  };
  const handleToggleSave = async (jobId) => {
  try {
    setSavingJob(jobId);

    const isSaved = savedJobs.some(
      (job) => job.job_id === jobId
    );

    const response = await fetch(
      `https://smarthire-so60.onrender.com/api/saved-jobs/${jobId}`,
      {
        method: isSaved ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!data.success) {
      alert(data.message || "Unable to update bookmark");
      return;
    }

    if (isSaved) {
      setSavedJobs((previous) =>
        previous.filter((job) => job.job_id !== jobId)
      );
    } else {
      const savedResponse = await fetch(
        "https://smarthire-so60.onrender.com/api/saved-jobs/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const savedData = await savedResponse.json();

      if (savedData.success) {
        setSavedJobs(savedData.savedJobs || []);
      }
    }
  } catch (error) {
    console.error("Bookmark error:", error);
    alert("Unable to update bookmark");
  } finally {
    setSavingJob(null);
  }
};
  const handleApply = async (jobId) => {
    try {
      setApplyingJob(jobId);
      setApplicationMessage("");

      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/applications/${jobId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      setApplicationMessage(data.message);

      if (data.success) {
        const historyResponse = await fetch(
          "https://smarthire-so60.onrender.com/api/applications/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const historyData = await historyResponse.json();

        if (historyData.success) {
          setApplications(historyData.applications || []);
        }
      }
    } catch (error) {
      setApplicationMessage("Unable to submit application.");
    } finally {
      setApplyingJob(null);
    }
  };
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };
const profileFields = [
  profile?.name,
  profile?.email,
  profile?.university_id,
  profile?.branch,
  profile?.cgpa !== null && profile?.cgpa !== undefined && profile?.cgpa !== "",
  profile?.graduation_year,
  profile?.skills?.length > 0,
  resumeUrl,
];

const completedFields = profileFields.filter(Boolean).length;
const profileCompletion = Math.round(
  (completedFields / profileFields.length) * 100
);
  const filteredJobs = jobs.filter((job) =>
    `${job.job_title} ${job.company_name} ${job.location} ${(job.required_skills || []).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  if (loading) {
    return <div className="p-10 text-center">Loading SmartHire...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </h1>

        <div className="flex items-center gap-5">
          <span className="hidden text-sm text-slate-600 sm:block">
            Student Portal
          </span>
          <button
  onClick={() => navigate("/applications")}
  className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
>
  My Applications
</button>
<button
  onClick={() => navigate("/saved-jobs")}
  className="rounded-lg bg-yellow-50 px-4 py-2 text-sm font-semibold text-yellow-700 hover:bg-yellow-100"
>
  ★ Saved Jobs ({savedJobs.length})
</button>
<button
  onClick={() => setShowNotifications(!showNotifications)}
className="relative px-4 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700">
  🔔 

  {unreadCount > 0 && (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
      {unreadCount}
    </span>
  )}
</button>

{showNotifications && (
  <div className="absolute right-4 top-20 w-80 bg-white text-gray-800 rounded-xl shadow-2xl z-50 border border-gray-200">

    

<div className="p-4 border-b border-gray-100">

  {/* HEADER */}
  <div className="flex justify-between items-center mb-3">

    <h3 className="font-bold text-lg text-gray-800">
      Notifications
    </h3>

    <span className="text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
      {unreadCount} unread
    </span>

  </div>

  {/* NOTIFICATION CENTER LINK */}
  <button
    onClick={() => {
      setShowNotifications(false);
      navigate("/notifications");
    }}
    className="w-full flex items-center justify-center gap-2
               py-2.5 px-3 rounded-lg
               bg-blue-50 hover:bg-blue-100
               text-blue-700 font-semibold text-sm
               transition-colors"
  >
    <span>🔔</span>
    <span>View All Notifications</span>
    <span>→</span>
  </button>

</div>

    <div className="max-h-80 overflow-y-auto">

      {notifications.length === 0 ? (
        <p className="p-5 text-center text-gray-500">
          No notifications yet.
        </p>
      ) : (
        notifications.map((notification) => (
          <div
  key={notification.notification_id}
  onClick={async () => {
    if (notification.is_read) return;

    try {
      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/notifications/${notification.notification_id}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications((previous) =>
          previous.map((item) =>
            item.notification_id === notification.notification_id
              ? { ...item, is_read: true }
              : item
          )
        );
      }
    } catch (error) {
      console.error("Mark notification as read error:", error);
    }
  }}
  className={`p-4 border-b cursor-pointer ${
    notification.is_read ? "bg-white" : "bg-blue-50"
  }`}
>
  
            <h4 className="font-semibold text-sm">
              {notification.title}
            </h4>

            <p className="text-sm text-gray-600 mt-1">
              {notification.message}
            </p>

            <p className="text-xs text-gray-400 mt-2">
              {new Date(notification.created_at).toLocaleString()}
            </p>
          </div>
        ))
      )}

    </div>
  </div>
)}
          <button
            onClick={logout}
            className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-12">
        {/* LEFT PROFILE SIDEBAR */}
        <aside className="space-y-5 lg:col-span-3">
          <div className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="h-24 bg-gradient-to-r from-blue-700 to-indigo-500" />
            <div className="-mt-10 px-5 pb-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700">
                {profile?.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <h2 className="mt-3 text-xl font-bold text-slate-800">
                {profile?.name || "Student"}
              </h2>
              <p className="text-sm text-slate-500">
                {profile?.branch || "Student"} Student
              </p>
<div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
  <div className="flex items-center justify-between">
    <h3 className="font-semibold text-blue-900">
      Profile Completion
    </h3>
    <span className="font-bold text-blue-700">
      {profileCompletion}%
    </span>
  </div>

  <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-200">
    <div
      className="h-full rounded-full bg-blue-600 transition-all duration-500"
      style={{ width: `${profileCompletion}%` }}
    />
  </div>

  <p className="mt-2 text-xs text-blue-700">
    {profileCompletion === 100
      ? "Your profile is complete!"
      : "Complete your profile to improve your placement opportunities."}
  </p>
</div>

<button
  type="button"
  onClick={handleEditProfile}
  className="mt-4 w-full rounded-lg bg-blue-600 p-3 text-white"
>
  ✏️ Edit Profile
</button>
              <hr className="my-4" />

              <div className="space-y-3 text-sm">
                <p>
                  <strong>University ID:</strong>{" "}
                  {profile?.university_id || "Not added"}
                </p>
                <p>
                  <strong>College:</strong>{" "}
                  {profile?.college_name || "Not added"}
                </p>
                <p>
                  <strong>CGPA:</strong> {profile?.cgpa || "Not added"}
                </p>
                <p>
                  <strong>Graduation:</strong>{" "}
                  {profile?.graduation_year || "Not added"}
                </p>
                <p>
                  <strong>Email:</strong> {profile?.email || "Not added"}
                </p>
              </div>

              <hr className="my-4" />

              <h3 className="font-semibold text-slate-800">My Skills</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(profile?.skills || []).map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

         

{/* RESUME SECTION */}
<div className="rounded-xl bg-white p-5 shadow-sm">
  <h3 className="font-bold text-slate-800">My Resume</h3>

  <p className="mt-2 text-sm text-slate-500">
    Manage your latest resume in PDF format (maximum 5 MB).
  </p>

  {resumeUrl && !isUpdatingResume ? (
    <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📄</span>
        <div className="flex-1">
          <p className="font-semibold text-slate-800">
            Resume Uploaded
          </p>
          <p className="text-xs text-green-700">
            Your resume is saved successfully.
          </p>
        </div>
        <span className="font-bold text-green-700">✓</span>
      </div>

      <div className="mt-4 flex gap-3">
        <a
          href={`https://smarthire-so60.onrender.com${resumeUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white"
        >
          View Resume
        </a>

        <button
          type="button"
          onClick={() => setIsUpdatingResume(true)}
          className="flex-1 rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white"
        >
          Update Resume
        </button>
      </div>
    </div>
  ) : (
    <div className="mt-4">
      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => setResume(e.target.files[0])}
        className="w-full text-sm"
      />

      <button
        onClick={handleResumeUpload}
        disabled={uploading || !resume}
        className="mt-4 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {uploading
          ? "Uploading..."
          : resumeUrl
            ? "Upload Updated Resume"
            : "Upload Resume"}
      </button>

      {resumeUrl && (
        <button
          type="button"
          onClick={() => {
            setIsUpdatingResume(false);
            setResume(null);
          }}
          className="mt-2 w-full py-2 text-sm text-slate-500"
        >
          Cancel Update
        </button>
      )}
    </div>
  )}

  {resumeMessage && (
    <p className="mt-3 text-sm text-blue-700">
      {resumeMessage}
    </p>
  )}
</div>

        </aside>

        {/* CENTER JOB FEED */}
        <section className="lg:col-span-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-800">
              Find Your Next Opportunity
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Discover jobs based on your academic qualifications and skills.
            </p>

            <input
              type="text"
              placeholder="Search job title, company or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mt-5 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              Recommended Jobs
            </h2>
            <span className="text-sm text-slate-500">
              {filteredJobs.length} opportunities
            </span>
          </div>

          <div className="mt-4 space-y-5">
            {filteredJobs.length === 0 ? (
              <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                <h3 className="font-semibold text-slate-700">
                  No matching jobs found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try searching for another skill or job title.
                </p>
              </div>
            ) : (
              filteredJobs.map((job) => (
                <article
                  key={job.job_id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">
                        {job.job_title}
                      </h3>
                      <p className="mt-1 font-semibold text-blue-700">
                        {job.company_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="rounded-lg bg-green-50 px-3 py-1 text-sm font-bold text-green-700">
                        {job.match_percentage}% Match
                      </span>

                      <p
                        className={`mt-2 text-xs font-semibold ${
                          job.is_eligible ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {job.is_eligible ? "Eligible to Apply" : "Not Eligible"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span>📍 {job.location || "Not specified"}</span>
                    <span>💰 {job.salary || "Not disclosed"}</span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {job.description || "No description available."}
                  </p>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-slate-700">
                      Required Skills
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(job.required_skills || []).map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-md bg-slate-100 px-3 py-1 text-xs text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-green-50 p-3">
                      <p className="text-xs font-bold text-green-700">
                        Matched Skills
                      </p>
                      <p className="mt-2 text-sm text-green-800">
                        {job.matched_skills?.join(", ") || "None"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-red-50 p-3">
                      <p className="text-xs font-bold text-red-700">
                        Missing Skills
                      </p>
                      <p className="mt-2 text-sm text-red-800">
                        {job.missing_skills?.join(", ") || "None"}
                      </p>
                    </div>
      
                  </div>
                  
<div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
  <div>
    <span className="text-sm text-slate-500">
      Minimum CGPA: {job.min_cgpa}
    </span>

    {(() => {
      const application = applications.find(
        (item) => item.job_id === job.job_id
      );

      if (!application) return null;

      const status = application.status || "Applied";

      const statusStyle =
        status === "Selected"
          ? "bg-green-50 text-green-700"
          : status === "Rejected"
            ? "bg-red-50 text-red-700"
            : status === "Shortlisted"
              ? "bg-blue-50 text-blue-700"
              : "bg-yellow-50 text-yellow-700";

      return (
        <div className="mt-3">
          <p className="text-xs text-slate-500">
            Application Status
          </p>
          <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}>
            {status}
          </span>
        </div>
      );
    })()}
  </div>

 <div className="flex gap-2">
  <button
    type="button"
    onClick={() => handleToggleSave(job.job_id)}
    disabled={savingJob === job.job_id}
    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
  >
    {savingJob === job.job_id
      ? "Saving..."
      : savedJobs.some((saved) => saved.job_id === job.job_id)
        ? "★ Saved"
        : "☆ Save"}
  </button>

  <button
    onClick={() => handleApply(job.job_id)}
    disabled={
      !job.is_eligible ||
      applications.some(
        (application) => application.job_id === job.job_id
      ) ||
      applyingJob === job.job_id
    }
    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
  >
    {applyingJob === job.job_id
      ? "Applying..."
      : applications.some(
          (application) => application.job_id === job.job_id
        )
        ? "Already Applied"
        : job.is_eligible
          ? "Apply Now"
          : "Not Eligible"}
  </button>
</div>
</div>

                </article>
              ))
            )}
          </div>
          


        </section>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-5 lg:col-span-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-800">Placement Insights</h3>
            <div className="mt-4 rounded-lg bg-blue-50 p-4">
              <p className="text-2xl font-bold text-blue-700">{jobs.length}</p>
              <p className="text-sm text-slate-600">Available Opportunities</p>
            </div>
            <div className="mt-3 rounded-lg bg-green-50 p-4">
              <p className="text-2xl font-bold text-green-700">
                {profile?.skills?.length || 0}
              </p>
              <p className="text-sm text-slate-600">Skills in Your Profile</p>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-800">Career Tip</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Keep your technical skills updated and tailor your resume to the
              requirements of each job to improve your placement chances.
            </p>
          </div>
        </aside>
         </main>

      {/* EDIT PROFILE POPUP */}
      {isEditingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsEditingProfile(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">
                Edit Student Profile
              </h3>

              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="text-2xl text-gray-500 hover:text-red-500"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-3">
              {[
                ["name", "Full Name"],
                ["email", "Email"],
                ["university_id", "University ID"],
                ["branch", "Branch"],
                ["cgpa", "CGPA"],
                ["graduation_year", "Graduation Year"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    {label}
                  </label>

                  <input
                    type={
                      field === "email"
                        ? "email"
                        : field === "cgpa" || field === "graduation_year"
                          ? "number"
                          : "text"
                    }
                    step={field === "cgpa" ? "0.01" : "1"}
                    min={field === "cgpa" ? "0" : field === "graduation_year" ? "2000" : undefined}
                    max={field === "cgpa" ? "10" : undefined}
                    required
                    value={editProfileData[field]}
                    onChange={(e) =>
                      setEditProfileData({
                        ...editProfileData,
                        [field]: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Skills (comma separated)
                </label>

                <textarea
                  rows="3"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />
              </div>

              {profileEditMessage && (
                <p className="text-sm text-blue-700">
                  {profileEditMessage}
                </p>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="flex-1 rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {profileSaving ? "Saving..." : "Save Profile"}
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="flex-1 rounded-lg bg-slate-200 py-2.5 font-semibold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}


export default Dashboard;
