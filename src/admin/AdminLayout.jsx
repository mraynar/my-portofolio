import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDarkMode } from "../useDarkMode";
import { Icon } from "../components";
import { AdminStatusBanner } from "./ui/AdminPrimitives";
import { AdminSidebarNav } from "./ui/AdminSidebarNav";
import {
  checkIsAdmin,
  signOutAdmin,
  getSiteSettings,
  getProjects,
  getServices,
  getExperience,
  getSkillCategories,
  getEducation,
  getCertifications,
  getContactMessages,
  supabase,
} from "../lib/supabase";
import AdminOverview from "./AdminOverview";
import AdminProfile from "./AdminProfile";
import AdminServices from "./AdminServices";
import AdminProjects from "./AdminProjects";
import AdminExperience from "./AdminExperience";
import AdminSkills from "./AdminSkills";
import AdminEducationCerts from "./AdminEducationCerts";
import AdminMessages from "./AdminMessages";

export default function AdminLayout({ dark: propDark, toggleDark: propToggleDark }) {
  const [internalDark, internalToggleDark] = useDarkMode();
  const dark = propDark !== undefined ? propDark : internalDark;
  const toggleDark = propToggleDark || internalToggleDark;
  const navigate = useNavigate();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [settings, setSettings] = useState(null);
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [experience, setExperience] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [messages, setMessages] = useState([]);

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    setLoadError("");
    try {
      const [s, p, svc, e, sk, ed, ct, m] = await Promise.all([
        getSiteSettings(),
        getProjects(),
        getServices(),
        getExperience(),
        getSkillCategories(),
        getEducation(),
        getCertifications(),
        getContactMessages(),
      ]);
      setSettings(s);
      setProjects(p);
      setServices(svc);
      setExperience(e);
      setSkills(sk);
      setEducation(ed);
      setCertifications(ct);
      setMessages(m);
    } catch (err) {
      setLoadError(err?.message || "Failed to load CMS data.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkIsAdmin().then((isAdmin) => {
      if (!active) return;
      if (!isAdmin) {
        navigate("/admin/login");
      } else {
        setCheckingAuth(false);
        fetchAllData();
      }
    });
    return () => {
      active = false;
    };
  }, [navigate, fetchAllData]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [drawerOpen]);

  const handleSignOut = async () => {
    await signOutAdmin();
    navigate("/admin/login");
  };

  if (checkingAuth) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-6"
        style={{ backgroundColor: "var(--canvas)", color: "var(--ink)" }}
      >
        <AdminStatusBanner variant="loading" title="Checking admin session..." />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: "grid", count: null },
    { id: "profile", label: "Profile & Home", icon: "user", count: null },
    { id: "services", label: "Services", icon: "layers", count: services.length },
    { id: "projects", label: "Work / Projects", icon: "folder", count: projects.length },
    { id: "experience", label: "Experience", icon: "briefcase", count: experience.length },
    { id: "skills", label: "Skills", icon: "code", count: skills.length },
    { id: "education", label: "Education & Certs", icon: "education", count: education.length + certifications.length },
    { id: "messages", label: "Messages", icon: "mail", count: messages.length },
  ];

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "var(--canvas)", color: "var(--ink)" }}
    >
      <header
        className="sticky top-0 z-40 flex min-h-[64px] items-center justify-between gap-3 border-b px-4 sm:px-6"
        style={{ backgroundColor: "var(--canvas)", borderColor: "var(--line)" }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={drawerOpen}
            className="editorial-btn-secondary min-w-[44px] px-3 lg:hidden"
          >
            <Icon name={drawerOpen ? "x" : "menu"} size={18} />
          </button>
          <span className="text-sm font-medium">Muhammad Raynar</span>
          <span
            className="hidden rounded border px-2 py-0.5 font-mono text-xs sm:inline-block"
            style={{ borderColor: "var(--line)", color: "var(--muted)" }}
          >
            CMS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="editorial-btn-secondary min-w-[44px] px-3"
          >
            <Icon name={dark ? "sun" : "moon"} size={16} />
          </button>
          <Link to="/" className="editorial-btn-secondary text-xs">
            <Icon name="external-link" size={14} />
            <span className="hidden sm:inline">View site</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="editorial-btn-secondary text-xs"
            style={{ color: "var(--danger)" }}
          >
            <Icon name="log-out" size={14} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <AdminSidebarNav
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
          connectedLabel={supabase ? "Supabase connected" : "Local fallback mode"}
        />

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-4xl">
            {loadError ? (
              <div className="mb-6">
                <AdminStatusBanner
                  variant="error"
                  title="Data loading error"
                  message={loadError}
                  action={
                    <button type="button" onClick={fetchAllData} className="editorial-btn-secondary text-xs">
                      Retry
                    </button>
                  }
                />
              </div>
            ) : null}

            {loadingData && !settings ? (
              <AdminStatusBanner variant="loading" title="Loading workspace data..." />
            ) : null}

            {activeTab === "overview" ? (
              <AdminOverview
                projectsCount={projects.length}
                servicesCount={services.length}
                experienceCount={experience.length}
                skillsCount={skills.length}
                educationCount={education.length}
                certificationsCount={certifications.length}
                messages={messages}
                onNavigateTab={setActiveTab}
                onRefresh={fetchAllData}
              />
            ) : null}
            {activeTab === "profile" ? <AdminProfile initialSettings={settings} onSaved={fetchAllData} /> : null}
            {activeTab === "services" ? <AdminServices initialServices={services} onSaved={fetchAllData} /> : null}
            {activeTab === "projects" ? <AdminProjects initialProjects={projects} onSaved={fetchAllData} /> : null}
            {activeTab === "experience" ? (
              <AdminExperience
                initialExperience={experience}
                initialSettings={settings}
                onSaved={fetchAllData}
              />
            ) : null}
            {activeTab === "skills" ? <AdminSkills initialCategories={skills} onSaved={fetchAllData} /> : null}
            {activeTab === "education" ? (
              <AdminEducationCerts initialEducation={education} initialCerts={certifications} onSaved={fetchAllData} />
            ) : null}
            {activeTab === "messages" ? <AdminMessages initialMessages={messages} onSaved={fetchAllData} /> : null}
          </div>
        </main>
      </div>
    </div>
  );
}
