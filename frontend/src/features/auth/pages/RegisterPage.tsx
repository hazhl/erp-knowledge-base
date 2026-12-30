
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useAuth } from "../../../app/providers/AuthProvider";

export default function RegisterPage() {
  const { register, isLoading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    try {
      const response = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      setSuccessMessage(response.message);
      setFullName("");
      setEmail("");
      setPassword("");
    } catch {
      setError(
        "Registration failed. Please check your information, use your company email, or contact your manager."
      );
    }
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-8 shadow-sm">
      <h1 className="text-2xl font-bold">Create an account</h1>

      <p className="mt-2 text-sm text-text-secondary">
        Register using your work email address.
      </p>

      {successMessage ? (
        <div className="mt-6 space-y-4">
          <div
            role="status"
            className="rounded-lg border border-border bg-surface p-4"
          >
            <h2 className="font-semibold">Registration submitted!</h2>

            <p className="mt-2 text-sm text-text-secondary">
              {successMessage}
            </p>

            <p className="mt-2 text-sm text-text-secondary">
              You can sign in once your manager approves and activates
              your account.
            </p>
          </div>

          <Link
            to="/login"
            className="block text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Go to sign in
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-medium"
              >
                Full name
              </label>

              <input
                id="fullName"
                type="text"
                autoComplete="name"
                minLength={2}
                maxLength={200}
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Work email
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                maxLength={256}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                maxLength={256}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-brand-500"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-danger/10 p-3 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Submitting..." : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-5">
            <p className="text-sm text-text-secondary">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-brand-600 hover:text-brand-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </>
      )}
    </section>
  );
}
