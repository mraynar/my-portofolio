import { useState } from "react";
import { FloatingAlert } from "../components";
import { PERSONAL_INFO, WORKFLOW_STEPS } from "../data";
import {
  AdminPageHeader,
  AdminField,
  AdminStickyActions,
  AdminStatusBanner,
} from "./ui/AdminPrimitives";
import { ProfileIdentityPanel } from "./profile/ProfileIdentityPanel";
import { WorkflowStepsEditor } from "./profile/WorkflowStepsEditor";
import ImageCropModal from "./ImageCropModal";
import { saveSiteSettings, uploadStorageFile } from "../lib/supabase";
import { getImageExtension } from "./cropUtils";

export default function AdminProfile({ initialSettings, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...PERSONAL_INFO,
    workflowSteps: WORKFLOW_STEPS,
    ...(initialSettings || {}),
  }));
  const [subTab, setSubTab] = useState("identity");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropTarget, setCropTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  if (!initialSettings) {
    return (
      <AdminStatusBanner variant="loading" title="Loading profile settings..." />
    );
  }

  const updateField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setFeedback(null);
    try {
      await saveSiteSettings(form.rawId, form);
      await onSaved?.();
      setFeedback({ type: "success", text: "Profile and Home content saved." });
    } catch (err) {
      const msg = err?.message || "Failed to save profile settings.";
      setErrorMsg(msg);
      setFeedback({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleCropConfirm = async (file) => {
    const target = cropTarget;
    setCropTarget(null);
    if (!target) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const prefix = target.field === "connectAvatar" ? "connect" : "avatar";
      const ext = getImageExtension(file);
      const url = await uploadStorageFile("media", `profile/${prefix}-${Date.now()}.${ext}`, file);
      updateField(target.field, url);
      setFeedback({ type: "success", text: `${target.label} uploaded. Click Save profile to publish.` });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleCvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadStorageFile("documents", `cv-${Date.now()}.pdf`, file);
      updateField("cvUrl", url);
      setFeedback({ type: "success", text: "CV uploaded cleanly." });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to upload CV document.");
    } finally {
      setUploading(false);
    }
  };

  const subTabs = [
    { id: "identity", label: "Hero & Identity" },
    { id: "about", label: "About & Mindset" },
    { id: "workflow", label: "How I work" },
    { id: "links", label: "Contact Links" },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Profile & Home"
        subtitle="Manage public hero copy, portrait photo, business mindset, and workflow steps."
      />
      <FloatingAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {errorMsg ? (
        <div className="mb-6">
          <AdminStatusBanner variant="error" title="Save error" message={errorMsg} />
        </div>
      ) : null}

      <div className="mb-6 flex flex-wrap gap-2">
        {subTabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border px-4 text-sm font-medium"
              style={{
                backgroundColor: active ? "var(--ink)" : "transparent",
                color: active ? "var(--canvas)" : "var(--ink)",
                borderColor: active ? "var(--ink)" : "var(--line)",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {subTab === "identity" ? (
          <ProfileIdentityPanel
            form={form}
            updateField={updateField}
            uploading={uploading}
            onSelectPortrait={(file) =>
              setCropTarget({
                file,
                field: "avatar",
                aspectRatio: 4 / 5,
                title: "Crop About portrait photo",
                label: "About photo",
              })
            }
            onSelectConnectAvatar={(file) =>
              setCropTarget({
                file,
                field: "connectAvatar",
                aspectRatio: 1,
                title: "Crop Let's connect profile photo",
                label: "Connect photo",
              })
            }
            onUploadCv={handleCvUpload}
          />
        ) : null}

        {subTab === "about" ? (
          <div className="space-y-5">
            <AdminField label="About Story Paragraph 1">
              <textarea
                rows={3}
                value={form.aboutP1 || ""}
                onChange={(e) => updateField("aboutP1", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="About Story Paragraph 2">
              <textarea
                rows={3}
                value={form.aboutP2 || ""}
                onChange={(e) => updateField("aboutP2", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="Business Mindset Statement (English)">
              <textarea
                rows={2}
                value={form.aboutBusinessMindset || ""}
                onChange={(e) => updateField("aboutBusinessMindset", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
            <AdminField label="Business Mindset Statement (Indonesian)">
              <textarea
                rows={2}
                value={form.aboutBusinessMindsetId || ""}
                onChange={(e) => updateField("aboutBusinessMindsetId", e.target.value)}
                className="editorial-input resize-y"
              />
            </AdminField>
          </div>
        ) : null}

        {subTab === "workflow" ? (
          <WorkflowStepsEditor
            steps={form.workflowSteps || WORKFLOW_STEPS}
            onChange={(steps) => updateField("workflowSteps", steps)}
          />
        ) : null}

        {subTab === "links" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Email Address">
              <input
                type="email"
                value={form.email || ""}
                onChange={(e) => updateField("email", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="GitHub URL">
              <input
                type="url"
                value={form.github || ""}
                onChange={(e) => updateField("github", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="LinkedIn URL">
              <input
                type="url"
                value={form.linkedin || ""}
                onChange={(e) => updateField("linkedin", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="Instagram URL">
              <input
                type="url"
                value={form.instagram || ""}
                onChange={(e) => updateField("instagram", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
            <AdminField label="CV Document URL">
              <input
                type="url"
                value={form.cvUrl || ""}
                onChange={(e) => updateField("cvUrl", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
          </div>
        ) : null}

        <AdminStickyActions isSaving={saving} saveLabel="Save profile" />
      </form>

      {cropTarget ? (
        <ImageCropModal
          file={cropTarget.file}
          aspectRatio={cropTarget.aspectRatio}
          title={cropTarget.title}
          onConfirm={handleCropConfirm}
          onCancel={() => setCropTarget(null)}
        />
      ) : null}
    </div>
  );
}
