import { contactDetails } from "@/data/site-content";
import { getPage } from "@/lib/cms/public";

import InquiryForm from "./InquiryForm";
import PageIdentity from "./PageIdentity";
import { SiteFrame, Eyebrow } from "./shared";

import styles from "./SitePages.module.css";

// Kept apart from SitePages.tsx: a route loads the client code of every component its
// server module imports, so the enquiry form must only be imported where it is rendered.
export async function ContactLandingPage({
  defaultInterest,
  defaultMessage
}: {
  defaultInterest?: string;
  defaultMessage?: string;
}) {
  const contact = await getPage("contact");
  const emailFallback = { prefix: contactDetails.emailFallbackPrefix, email: contactDetails.email };
  return (
    <SiteFrame>
      <PageIdentity page="contact" />
      <section className={`${styles.contactSection} ${styles.toneBlack}`}>
        <div className={styles.contactGrid}>
          <div data-reveal="">
            <Eyebrow>Contact</Eyebrow>
            <h1>{contact.title}</h1>
            <p>{contact.introduction}</p>
            <div className={styles.contactDetails}>
              <div><Eyebrow>{contact.emailLabel}</Eyebrow><a href={"mailto:" + contactDetails.email}>{contactDetails.email}</a></div>
            </div>
            <a href={contact.booking.href} className={`${styles.primaryButton} ${styles.contactBooking}`}>
              {contact.booking.label}
            </a>
          </div>
          <div data-reveal="">
            <InquiryForm emailFallback={emailFallback} defaultInterest={defaultInterest} defaultMessage={defaultMessage} />
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
