import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");

  const [form, setForm] = useState({
    email: "",
    password: "",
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

    try {
      const response = await fetch(
        "https://smarthire-so60.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            role,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      // Verify selected role matches account role
      if (result.user.role !== role) {
        throw new Error("Please select the correct login type.");
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      setMessage("Login successful!");

      setTimeout(() => {
        if (role === "company") {
          navigate("/company-dashboard");
        } else {
          navigate("/dashboard");
        }
      }, 700);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <Link to="/" className="text-2xl font-bold text-blue-700">
          SmartHire<span className="text-orange-500">.</span>
        </Link>

        <h2 className="mt-6 text-3xl font-bold text-slate-800">
          Welcome Back!
        </h2>

        <p className="mt-2 text-slate-500">
          Select your account type to continue.
        </p>

        {/* ROLE SELECTION */}
        <div className="mt-6 grid grid-cols-2 gap-3">

          <button
            type="button"
            onClick={() => {
              setRole("student");
              setMessage("");
            }}
            className={`rounded-xl border-2 p-4 text-center transition ${
              role === "student"
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 text-slate-600 hover:border-blue-300"
            }`}
          >
            <div className="text-3xl">🎓</div>
            <p className="mt-2 font-bold">Student</p>
            <p className="mt-1 text-xs">Find opportunities</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole("company");
              setMessage("");
            }}
            className={`rounded-xl border-2 p-4 text-center transition ${
              role === "company"
                ? "border-orange-500 bg-orange-50 text-orange-600"
                : "border-slate-200 text-slate-600 hover:border-orange-300"
            }`}
          >
            <div className="text-3xl">🏢</div>
            <p className="mt-2 font-bold">Company</p>
            <p className="mt-1 text-xs">Hire talented students</p>
          </button>

        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          {message && (
            <p className={`rounded-lg p-3 text-sm ${
              message === "Login successful!"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-lg py-3 font-semibold text-white transition disabled:opacity-60 ${
              role === "student"
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-orange-500 hover:bg-orange-600"
            }`}
          >
            {loading
              ? "Logging in..."
              : `Login as ${role === "student" ? "Student" : "Company"}`}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-blue-600">
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;