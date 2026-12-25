import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { Navbar, Footer, CaseStudyModal, Icon } from "./components";
import { HomePage } from "./pages/HomePage";
import { useDarkMode } from "./useDarkMode";
import {
  PERSONAL_INFO,
  PROJECTS,
  EXPERIENCE,
  EDUCATION,
  DEFAULT_SERVICES,
} from "./data";
import {
  getSiteSettings,
  getProjects,
  getExperience,
  getEducation,
  getServices,
  getCertifications,
} from "./lib/supabase";
import { subscribeDataSync } from "./lib/localDb";
import ProjectPage from "./ProjectPage";
import ExperiencePage from "./ExperiencePage";
import NotFoundPage from "./NotFoundPage";

const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const AdminLayout = lazy(() => import("./admin/AdminLayout"));

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center p-6"
      style={{ backgroundColor: "var(--canvas)", color: "var(--ink)" }}
    >
      <div className="flex items-center gap-3 text-sm" style={{ color: "var(--muted)" }}>
        <Icon name="loader" size={16} className="animate-spin" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

function RouteTitleManager() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const isEn = language === "en";
    if (pathname.startsWith("/admin")) {
      document.title = "Admin CMS | Muhammad Raynar";
    } else if (pathname === "/projects") {
      document.title = isEn
        ? "Work | Muhammad Raynar Hammam"
        : "Karya | Muhammad Raynar Hammam";
    } else if (pathname === "/experience") {
      document.title = isEn
        ? "Experience | Muhammad Raynar Hammam"
        : "Pengalaman | Muhammad Raynar Hammam";
    } else {
      document.title = isEn
        ? "Muhammad Raynar Hammam | Web & Mobile Developer"
        : "Muhammad Raynar Hammam | Web & Mobile Developer";
    }
  }, [pathname, language]);

  return null;
}

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const isInitialMountRef = useRef(true);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const isInitial = isInitialMountRef.current;
    const prevPath = prevPathRef.current;
    isInitialMountRef.current = false;
    prevPathRef.current = pathname;

    if (isInitial && pathname === "/") {
      const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0];
      if (navEntry?.type === "reload") {
        if (window.location.hash) window.history.replaceState(null, "", "/");
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        return;
      }
    }

    if (hash) {
      const id = hash.replace("#", "");
      if (id === "home" || id === "top") {
        window.scrollTo({ top: 0, left: 0, behavior: prevPath === pathname ? "smooth" : "instant" });
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: prevPath === pathname && !isInitial ? "smooth" : "instant",
          block: "start",
        });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

function PublicLayout({ children, dark, toggleDark, info }) {
  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "var(--canvas)", color: "var(--ink)" }}
    >
      <Navbar dark={dark} toggleDark={toggleDark} info={info} />
      <main className="flex-1">{children}</main>
      <Footer info={info} />
    </div>
  );
}

export default function App() {
  const [dark, toggleDark] = useDarkMode();
  const [selectedCaseStudy, setSelectedCaseStudy] = useState(null);
  const [info, setInfo] = useState(PERSONAL_INFO);
  const [projects, setProjects] = useState(PROJECTS);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [experience, setExperience] = useState(EXPERIENCE);
  const [education, setEducation] = useState(EDUCATION);
  const [certifications, setCertifications] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const loadPortfolioData = async () => {
      try {
        const [s, p, e, edu, svc, certs] = await Promise.all([
          getSiteSettings(),
          getProjects(),
          getExperience(),
          getEducation(),
          getServices(),
          getCertifications(),
        ]);
        if (!isMounted) return;
        if (s) setInfo(s);
        if (Array.isArray(p)) setProjects(p);
        if (Array.isArray(e)) setExperience(e);
        if (Array.isArray(edu)) setEducation(edu);
        if (Array.isArray(svc)) setServices(svc);
        if (Array.isArray(certs)) setCertifications(certs);
      } catch {
        // Retain fallback defaults on network failure
      }
    };

    loadPortfolioData();
    const unsubscribe = subscribeDataSync(loadPortfolioData);
    const onVisible = () => {
      if (document.visibilityState === "visible") loadPortfolioData();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", loadPortfolioData);

    return () => {
      isMounted = false;
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", loadPortfolioData);
    };
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <ScrollToTop />
        <RouteTitleManager />
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <PublicLayout dark={dark} toggleDark={toggleDark} info={info}>
                  <HomePage
                    info={info}
                    projects={projects}
                    services={services}
                    experience={experience}
                    education={education}
                    onOpenCaseStudy={setSelectedCaseStudy}
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/projects"
              element={
                <PublicLayout dark={dark} toggleDark={toggleDark} info={info}>
                  <ProjectPage
                    projects={projects}
                    info={info}
                    onOpenCaseStudy={setSelectedCaseStudy}
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/experience"
              element={
                <PublicLayout dark={dark} toggleDark={toggleDark} info={info}>
                  <ExperiencePage
                    experience={experience}
                    education={education}
                    certifications={certifications}
                    info={info}
                  />
                </PublicLayout>
              }
            />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/*"
              element={<AdminLayout dark={dark} toggleDark={toggleDark} />}
            />
            <Route
              path="*"
              element={
                <PublicLayout dark={dark} toggleDark={toggleDark} info={info}>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
        </Suspense>

        {selectedCaseStudy ? (
          <CaseStudyModal
            project={selectedCaseStudy}
            onClose={() => setSelectedCaseStudy(null)}
          />
        ) : null}
      </BrowserRouter>
    </LanguageProvider>
  );
}
