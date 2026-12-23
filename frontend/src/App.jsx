import { Routes, Route, Link } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import SavedJobs from "./pages/SavedJobs";
import CompanyDashboard from "./pages/CompanyDashboard";
import Notifications from "./pages/Notifications";

function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-800">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

          <Link to="/" className="text-3xl font-extrabold tracking-tight text-blue-700">
            SmartHire<span className="text-orange-500">.</span>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            <Link to="/" className="font-medium text-blue-700">
              Home
            </Link>
            <Link to="/jobs" className="font-medium text-slate-600 hover:text-blue-700">
              Explore Jobs
            </Link>
            <a href="#about" className="font-medium text-slate-600 hover:text-blue-700">
              About
            </a>
            <a href="#features" className="font-medium text-slate-600 hover:text-blue-700">
              Features
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-lg px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-100 sm:block"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>

        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              SMART CAMPUS RECRUITMENT PLATFORM
            </div>

            <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
              Your Skills.
              <br />
              Your Opportunity.
              <br />
              <span className="text-blue-600">Your Future.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Discover career opportunities, check your eligibility and
              connect with companies through intelligent skill matching.
              Make your campus placement journey smarter with SmartHire.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Get Started →
              </Link>

              <Link
                to="/jobs"
                className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
              >
                Explore Opportunities
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <span className="text-lg text-green-600">✓</span>
                Smart Skill Matching
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg text-green-600">✓</span>
                Easy Applications
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-lg">

            <div className="absolute -right-5 -top-5 h-full w-full rounded-3xl bg-blue-200/60 rotate-3" />

            <div className="relative rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-blue-200/60">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Welcome to SmartHire
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-900">
                    Career Dashboard
                  </h3>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-2xl">
                  🎓
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                <p className="text-sm text-blue-100">
                  Your next opportunity starts here
                </p>
                <h3 className="mt-2 text-2xl font-bold">
                  Find your perfect match.
                </h3>
                <p className="mt-2 text-sm text-blue-100">
                  Discover jobs based on your skills and academic profile.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50"
                >
                  Explore Jobs →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-2xl">🎯</div>
                  <p className="mt-3 font-bold text-slate-800">
                    Skill Matching
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Match your skills with jobs
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-2xl">📄</div>
                  <p className="mt-3 font-bold text-slate-800">
                    Applications
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Track your job applications
                  </p>
                </div>

              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
                <div className="rounded-full bg-green-100 p-2 text-green-700">
                  ✓
                </div>
                <div>
                  <p className="text-sm font-bold text-green-800">
                    Your career journey, simplified.
                  </p>
                  <p className="text-xs text-green-700">
                    One platform for campus recruitment.
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* PLATFORM HIGHLIGHTS */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-3 lg:px-10">

          <div className="text-center">
            <div className="text-3xl">🎓</div>
            <h3 className="mt-3 text-lg font-bold">For Students</h3>
            <p className="mt-2 text-sm text-slate-500">
              Discover opportunities and track applications.
            </p>
          </div>

          <div className="text-center sm:border-x sm:border-slate-100">
            <div className="text-3xl">🏢</div>
            <h3 className="mt-3 text-lg font-bold">For Companies</h3>
            <p className="mt-2 text-sm text-slate-500">
              Post jobs and discover suitable candidates.
            </p>
          </div>

          <div className="text-center">
            <div className="text-3xl">🤖</div>
            <h3 className="mt-3 text-lg font-bold">Smart Matching</h3>
            <p className="mt-2 text-sm text-slate-500">
              Compare skills and academic eligibility.
            </p>
          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

        <div className="mx-auto max-w-3xl text-center">
          <p className="font-bold tracking-widest text-blue-600">
            ABOUT SMART HIRE
          </p>

          <h2 className="mt-4 text-4xl font-extrabold text-slate-900">
            Making Campus Recruitment Smarter
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            SmartHire is an intelligent campus recruitment and skill matching
            platform designed to simplify the placement process. It connects
            students and companies while helping students understand their
            eligibility and improve their career readiness.
          </p>
        </div>

      </section>

      {/* FEATURES */}
      <section id="features" className="bg-slate-50 px-6 py-24">
        <div className="mx-auto max-w-7xl lg:px-4">

          <div className="text-center">
            <p className="font-bold tracking-widest text-blue-600">
              OUR FEATURES
            </p>

            <h2 className="mt-4 text-4xl font-extrabold text-slate-900">
              Everything You Need to Get Hired
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-500">
              Powerful tools that make the recruitment journey easier
              for both students and companies.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">

            {[
              {
                icon: "💼",
                title: "Explore Jobs",
                description:
                  "Discover placement opportunities from different companies and explore suitable job openings.",
                color: "bg-blue-50",
              },
              {
                icon: "🎯",
                title: "Intelligent Skill Matching",
                description:
                  "Understand how your skills match job requirements and identify skills you need to improve.",
                color: "bg-indigo-50",
              },
              {
                icon: "📄",
                title: "Resume Management",
                description:
                  "Upload and manage your resume to make your profile ready for job applications.",
                color: "bg-orange-50",
              },
              {
                icon: "📊",
                title: "Application Tracking",
                description:
                  "Keep track of your applications and stay updated on recruitment progress.",
                color: "bg-green-50",
              },
              {
                icon: "🔔",
                title: "Real-Time Notifications",
                description:
                  "Receive updates about applications, recruitment activities and important changes.",
                color: "bg-yellow-50",
              },
              {
                icon: "🏢",
                title: "Company Dashboard",
                description:
                  "Allow companies to manage job postings, review applicants and send offer letters.",
                color: "bg-purple-50",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${feature.color}`}>
                  {feature.icon}
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-8 py-16 text-center shadow-2xl shadow-blue-200 md:px-16">

          <p className="font-semibold tracking-widest text-blue-200">
            START YOUR JOURNEY TODAY
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Your Next Opportunity Is Waiting.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-blue-100">
            Join SmartHire and make your campus recruitment journey
            more organised, intelligent and successful.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-white px-8 py-4 font-bold text-blue-700 transition hover:bg-blue-50"
            >
              Create Your Account →
            </Link>

            <Link
              to="/login"
              className="rounded-xl border border-white/50 px-8 py-4 font-bold text-white transition hover:bg-white/10"
            >
              Login
            </Link>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 px-6 py-12 text-white">

        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3 lg:px-4">

          <div>
            <h2 className="text-3xl font-extrabold">
              SmartHire<span className="text-orange-500">.</span>
            </h2>

            <p className="mt-4 max-w-sm leading-7 text-slate-400">
              Connecting students with career opportunities through
              intelligent campus recruitment.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <Link to="/" className="hover:text-white">Home</Link>
              <Link to="/jobs" className="hover:text-white">Explore Jobs</Link>
              <Link to="/login" className="hover:text-white">Login</Link>
              <Link to="/register" className="hover:text-white">Register</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Platform</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <a href="#about" className="hover:text-white">About SmartHire</a>
              <a href="#features" className="hover:text-white">Our Features</a>
              <Link to="/jobs" className="hover:text-white">Career Opportunities</Link>
            </div>
          </div>

        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-slate-800 pt-7 text-center text-sm text-slate-500">
          © 2026 SmartHire. All rights reserved.
          <p className="mt-2">
            Connecting Talent with Opportunity.
          </p>
        </div>

      </footer>

    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/applications" element={<Applications />} />
      <Route path="/saved-jobs" element={<SavedJobs />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/company-dashboard" element={<CompanyDashboard />} />
    </Routes>
  );
}

export default App;