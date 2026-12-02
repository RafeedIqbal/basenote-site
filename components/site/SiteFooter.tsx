import Image from "next/image";
import Link from "next/link";

import { getPage } from "@/lib/cms/public";
import { SITE_NAME } from "@/lib/site-brand";
import CurrentYear from "./CurrentYear";
import { CookieSettings } from "./PrivacyChoices";

import styles from "./SiteChrome.module.css";

export default async function SiteFooter({ overlay = false }: { overlay?: boolean }) {
  const { footer: footerGroups, social: socialLinks, tagline } = await getPage("shared");
  return (
    <footer className={`${styles.footer} ${overlay ? styles.footerOverlay : ""}`}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerIdentity}>
            <Link href="/" className={styles.brand} aria-label="Basenote home">
              <Image
                src="/media/basenote-handoff/logo-white.png"
                alt=""
                width={30}
                height={30}
              />
              <span>Basenote</span>
            </Link>
            <p>{tagline}</p>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <span className={styles.footerGroupTitle}>{group.title}</span>
              <div className={styles.footerLinks}>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} className={styles.footerLink}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footerBottom}>
          <span>© <CurrentYear buildYear={new Date().getFullYear()} /> {SITE_NAME}. All rights reserved.</span>
          <CookieSettings />
          <nav className={styles.socialLinks} aria-label="Social media">
            {socialLinks.map((social) => (
              <a key={social.href} href={social.href}>
                {social.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
