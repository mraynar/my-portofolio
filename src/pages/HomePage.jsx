import { HeroSection } from "../components/home/HeroSection";
import { ExperienceLogoStrip } from "../components/home/ExperienceLogoStrip";
import { SelectedWorkSection } from "../components/home/SelectedWorkSection";
import { ServicesSection } from "../components/home/ServicesSection";
import { WorkflowSection } from "../components/home/WorkflowSection";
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
  return (
    <>
      <div className="flex min-h-[calc(100svh-var(--nav-h))] flex-col justify-between">
        <HeroSection info={info} />
        <ExperienceLogoStrip experience={experience} info={info} />
      </div>
      <AboutSection info={info} education={education} />
      <SelectedWorkSection
        projects={projects}
        onOpenCaseStudy={onOpenCaseStudy}
      />
      <ServicesSection services={services} />
      <WorkflowSection info={info} />
      <ExperienceSection experience={experience} />
      <ContactSection info={info} />
      <ConnectSection info={info} />
    </>
  );
}
