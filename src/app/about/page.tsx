import type { Metadata } from 'next';
import AboutContent from '@/components/pages-content/About-Content';

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Roman Khan — a full-stack developer passionate about building modern web applications, sharing knowledge, and exploring the latest in tech.",
};

const About = () => {
  return (
    <>
      <AboutContent />
    </>
  );
};

export default About;
