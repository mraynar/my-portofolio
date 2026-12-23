import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Icon } from "../components";
import { AdminField } from "./ui/AdminPrimitives";
import { signInAdmin } from "../lib/supabase";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    try {
      await signInAdmin(email, password);
      navigate("/admin");
    } catch (err) {
      setErrorMsg(err?.message || "Sign in failed. Verify email and password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className="flex min-h-screen items-center py-16"
      style={{ backgroundColor: "var(--canvas)", color: "var(--ink)" }}
    >
      <Container className="flex justify-center">
        <div className="w-full max-w-[420px]">
          <div className="mb-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm hover:underline"
              style={{ color: "var(--muted)" }}
            >
              <Icon name="arrow-left" size={16} />
              <span>Back to portfolio</span>
            </Link>
          </div>

          <div
            className="rounded-md border p-6 sm:p-8"
            style={{ borderColor: "var(--line)", backgroundColor: "var(--canvas)" }}
          >
            <div className="mb-6">
              <div className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                Admin CMS
              </div>
              <h1 className="editorial-h2 mt-2">Sign in</h1>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
                Manage portfolio copy, work case studies, services, and experience.
              </p>
            </div>

            {errorMsg ? (
              <div
                role="alert"
                className="mb-6 flex items-center gap-2 rounded-md border p-3.5 text-sm font-medium"
                style={{
                  backgroundColor: "var(--danger-bg)",
                  borderColor: "var(--danger)",
                  color: "var(--danger)",
                }}
              >
                <Icon name="alert" size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <AdminField label="Email" htmlFor="admin-email">
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="editorial-input"
                />
              </AdminField>

              <AdminField label="Password" htmlFor="admin-password">
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="editorial-input"
                />
              </AdminField>

              <button
                type="submit"
                disabled={isLoading}
                className="editorial-btn-primary mt-2 w-full"
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </div>
        </div>
      </Container>
    </main>
  );
}
