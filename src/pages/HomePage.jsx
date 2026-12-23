import { HeroSection } from "../components/home/HeroSection";
import { ExperienceLogoStrip } from "../components/home/ExperienceLogoStrip";
import { SelectedWorkSection } from "../components/home/SelectedWorkSection";
import { ServicesSection } from "../components/home/ServicesSection";
import { WorkflowSection } from "../components/home/WorkflowSection";
import { ExperienceSection } from "../components/home/ExperienceSection";
import { AboutSection } from "../components/home/AboutSection";
import { ContactSection } from "../components/home/ContactSection";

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
      <div className="flex min-h-[calc(100svh-var(--nav-h))] flex-col justify-between md:block md:min-h-0">
        <HeroSection info={info} />
        <ExperienceLogoStrip experience={experience} info={info} />
      </div>
      <SelectedWorkSection
        projects={projects}
        onOpenCaseStudy={onOpenCaseStudy}
      />
      <ServicesSection services={services} />
      <WorkflowSection info={info} />
      <ExperienceSection experience={experience} />
      <AboutSection info={info} education={education} />
      <ContactSection info={info} />
    </>
  );
}
