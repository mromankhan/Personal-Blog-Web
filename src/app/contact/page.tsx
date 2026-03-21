import type { Metadata } from 'next';
import ContactContent from '@/components/pages-content/Contact-Content';

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Roman Khan. Have a question, collaboration idea, or just want to say hello? Send a message and I'll get back to you.",
};

const Contact = () => {
  return (
    <>
      <ContactContent />
    </>
  );
};

export default Contact;
