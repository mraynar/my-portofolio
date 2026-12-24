import { useState } from "react";
import { HeroSection } from "../components/home/HeroSection";
import { ExperienceLogoStrip } from "../components/home/ExperienceLogoStrip";
import { SelectedWorkSection } from "../components/home/SelectedWorkSection";
import { ServicesSection } from "../components/home/ServicesSection";
import { WorkflowSection } from "../components/home/WorkflowSection";
import { EngineeringStandardsSection } from "../components/home/EngineeringStandardsSection";
import { ExperienceSection } from "../components/home/ExperienceSection";
import { AboutSection } from "../components/home/AboutSection";
import { ContactSection } from "../components/home/ContactSection";
import { ConnectSection } from "../components/home/ConnectSection";

export function HomePage({
  info,
  projects,
  services,
  experience,
  education,
  onOpenCaseStudy,
}) {
  const [selectedTopic, setSelectedTopic] = useState("");

  const handleInquireService = (serviceTitle) => {
    setSelectedTopic(serviceTitle);
    const target = document.getElementById("contact");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        document.getElementById("contact-message")?.focus();
      }, 350);
    }
  };

  return (
    <>
      <div className="flex min-h-[calc(100dvh-var(--nav-h))] flex-col justify-between sm:min-h-[calc(100svh-var(--nav-h))]">
        <HeroSection info={info} />
        <ExperienceLogoStrip experience={experience} info={info} />
      </div>
      <AboutSection info={info} education={education} />
      <SelectedWorkSection
        projects={projects}
        onOpenCaseStudy={onOpenCaseStudy}
      />
      <ServicesSection
        services={services}
        onInquireService={handleInquireService}
      />
      <WorkflowSection info={info} />
      <EngineeringStandardsSection />
      <ExperienceSection experience={experience} />
      <ContactSection topic={selectedTopic} onTopicChange={setSelectedTopic} />
      <ConnectSection info={info} />
    </>
  );
}
