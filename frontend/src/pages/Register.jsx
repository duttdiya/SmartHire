import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
 const [form, setForm] = useState({
  name: "",
  email: "",
  password: "",
  university_id: "",
  college_id: "1",
  branch: "",
  cgpa: "",
  graduation_year: "",
  skills: "",
  company_name: "",
});

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const data = {
      name: form.name,
      email: form.email,
      password: form.password,
      role,
    };

    if (role === "student") {
      Object.assign(data, {
        college_id: Number(form.college_id),
        university_id: form.university_id.trim(),
        branch: form.branch,
        cgpa: Number(form.cgpa),
        graduation_year: Number(form.graduation_year),
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
    } else {
      data.company_name = form.company_name;
    }

    try {
      const response = await fetch("https://smarthire-so60.onrender.com/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Registration failed");
      }

      setMessage(
        `Registration successful! Your User ID is ${result.user.user_id}.`,
      );

      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl">
        <Link to="/" className="text-2xl font-bold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </Link>

        <h2 className="mt-6 text-3xl font-bold">Create Your Account</h2>
        <p className="mt-2 text-slate-500">
          Join SmartHire and explore new opportunities.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`rounded-lg border p-3 font-semibold ${
              role === "student"
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-300"
            }`}
          >
            Student
          </button>

          <button
            type="button"
            onClick={() => setRole("company")}
            className={`rounded-lg border p-3 font-semibold ${
              role === "company"
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-300"
            }`}
          >
            Company
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={form.password}
            onChange={handleChange}
            className={inputClass}
            minLength={6}
            required
          />

          {role === "student" ? (
            <>
              <input
                name="university_id"
                placeholder="University ID"
                value={form.university_id}
                onChange={handleChange}
                className={inputClass}
                required
              />

              <input
                name="branch"
                placeholder="Branch (e.g. CSE)"
                value={form.branch}
                onChange={handleChange}
                className={inputClass}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  name="cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="CGPA"
                  value={form.cgpa}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />

                <input
                  name="graduation_year"
                  type="number"
                  placeholder="Graduation Year"
                  value={form.graduation_year}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <textarea
                name="skills"
                placeholder="Skills (Java, SQL, React)"
                value={form.skills}
                onChange={handleChange}
                className={inputClass}
                rows="3"
              />
              <p className="-mt-2 text-xs text-slate-400">
                Separate your skills using commas.
              </p>
            </>
          ) : (
            <input
              name="company_name"
              placeholder="Company Name"
              value={form.company_name}
              onChange={handleChange}
              className={inputClass}
              required
            />
          )}

          {message && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
