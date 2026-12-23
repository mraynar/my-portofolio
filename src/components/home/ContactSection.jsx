import { useState } from "react";
import { Container, Section } from "../ui/LayoutPrimitives";
import { FloatingAlert } from "../ui/FloatingAlert";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";
import { submitContactMessage } from "../../lib/supabase";

export function ContactSection({ topic = "", onTopicChange }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setFeedback({
        type: "error",
        text: isEn
          ? "Please complete your name, email, and project message."
          : "Mohon lengkapi nama, email, dan pesan proyek Anda.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await submitContactMessage({ ...form, subject: topic });
      setForm({ name: "", email: "", message: "" });
      onTopicChange?.("");
      setFeedback({
        type: "success",
        text: isEn
          ? "Inquiry received. I will reply via email within 24 hours."
          : "Pesan terkirim. Saya akan membalas melalui email maksimal 24 jam.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.message ||
          (isEn
            ? "Could not send message. Please email directly."
            : "Gagal mengirim pesan. Silakan kirim email langsung."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section id="contact" bordered>
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <h2 className="editorial-h2">
                {t("contact_title", "Start a project")}
              </h2>
              <p className="editorial-prose mt-4">
                {t(
                  "contact_subtitle",
                  "Have a web app, mobile product, or AI integration in mind? Share the scope and timeline below."
                )}
              </p>
            </div>

            <div
              className="divide-y border-t border-b"
              style={{ borderColor: "var(--line)" }}
            >
              <div className="flex min-h-[52px] items-center gap-3 py-3 text-sm">
                <span style={{ color: "var(--muted)" }}>
                  <Icon name="layers" size={16} />
                </span>
                <span style={{ color: "var(--ink)" }}>
                  {t("contact_scope_1", "Share your core workflow, goals, and target users")}
                </span>
              </div>

              <div className="flex min-h-[52px] items-center gap-3 py-3 text-sm">
                <span style={{ color: "var(--muted)" }}>
                  <Icon name="calendar" size={16} />
                </span>
                <span style={{ color: "var(--ink)" }}>
                  {t("contact_scope_2", "Include desired launch window or budget range")}
                </span>
              </div>

              <div className="flex min-h-[52px] items-center gap-3 py-3 text-sm">
                <span style={{ color: "var(--muted)" }}>
                  <Icon name="clock" size={16} />
                </span>
                <span style={{ color: "var(--ink)" }}>
                  {t("contact_response_time", "Typically responds within 24 hours.")}
                </span>
              </div>
            </div>

            <a
              href="#connect"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium transition-opacity duration-150 hover:opacity-75"
              style={{ color: "var(--muted)" }}
            >
              <span>
                {isEn
                  ? "Prefer direct email or social channels?"
                  : "Lebih nyaman lewat email atau media sosial?"}
              </span>
              <Icon name="arrow-down" size={14} />
            </a>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    {t("contact_name_label", "Name")}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t("contact_name_placeholder", "Your name")}
                    className="editorial-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    {t("contact_email_label", "Email")}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={t("contact_email_placeholder", "you@company.com")}
                    className="editorial-input"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: "var(--ink)" }}
                >
                  {t("contact_subject_label", "Project topic")}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={topic}
                  onChange={(e) => onTopicChange?.(e.target.value)}
                  placeholder={t(
                    "contact_subject_placeholder",
                    "Web app, mobile app, or integration inquiry"
                  )}
                  className="editorial-input"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: "var(--ink)" }}
                >
                  {t("contact_message_label", "Message")}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t(
                    "contact_message_placeholder",
                    "Share your goals, current workflow, and desired timeline..."
                  )}
                  className="editorial-input resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="editorial-btn-primary w-full sm:w-auto"
              >
                {submitting
                  ? t("contact_sending", "Sending...")
                  : t("contact_submit", "Send inquiry")}
              </button>
            </form>
          </div>
        </div>
      </Container>

      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />
    </Section>
  );
}
