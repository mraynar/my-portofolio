import { Link } from "react-router-dom";
import { Container, Icon } from "./components";
import { useLanguage } from "./context/LanguageContext";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-[70vh] items-center py-20">
      <Container>
        <div className="max-w-xl space-y-6">
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            404
          </div>
          <h1 className="editorial-h1">{t("not_found_title", "Page not found")}</h1>
          <p className="editorial-prose">
            {t(
              "not_found_desc",
              "The page you requested could not be found or has moved."
            )}
          </p>
          <div className="pt-2">
            <Link to="/" className="editorial-btn-primary">
              <Icon name="arrow-left" size={16} />
              <span>{t("not_found_home", "Back to home")}</span>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
