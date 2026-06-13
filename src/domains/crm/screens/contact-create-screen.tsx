import { ContactForm } from "../components/contact-form";
import { crmCopy } from "../copy";

interface ContactCreateScreenProps {
  linkDoctype?: string;
  linkName?: string;
}

export function ContactCreateScreen({ linkDoctype, linkName }: ContactCreateScreenProps) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{crmCopy.contact.create}</h1>
      <ContactForm linkDoctype={linkDoctype} linkName={linkName} />
    </div>
  );
}
