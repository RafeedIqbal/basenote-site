"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { reportEnquiryEvent } from "@/lib/site-analytics";
import ArrowIcon from "@/components/site/ArrowIcon";
import { submitPrivateLabelProject } from "@/app/actions/private-label-project";
import FormGuardFields from "@/components/contact/FormGuardFields";
import TurnstileField, { type TurnstileHandle } from "@/components/contact/TurnstileField";
import { TURNSTILE_RESPONSE_FIELD } from "@/lib/turnstile-constants";
import { privateLabelGuide as initial } from "@/data/site-content";
import { usePrivateGuide } from "./PrivateContent";
import styles from "./PrivateLabelGuide.module.css";

export default function GuideProjectForm() {
  const content = usePrivateGuide();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState({ message: "", attempt: 0 });
  const [success, setSuccess] = useState(false);
  const [verified, setVerified] = useState(false);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const busy = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const reportError = (message: string) =>
    setError((current) => ({ message, attempt: current.attempt + 1 }));

  useEffect(() => {
    if (error.message) errorRef.current?.focus();
  }, [error]);

  useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current) return;
    const token = turnstileRef.current?.getToken();
    if (!token) return;
    const data = new FormData(event.currentTarget);
    data.set(TURNSTILE_RESPONSE_FIELD, token);
    const images = data
      .getAll("inspiration")
      .filter(
        (entry): entry is File => entry instanceof File && Boolean(entry.name),
      );
    // An unselected file input contributes an empty File. Do not serialize that
    // placeholder through the server action as if it were an uploaded image.
    if (!images.length) data.delete("inspiration");
    if (
      images.length > 3 ||
      images.reduce((sum, file) => sum + file.size, 0) > 3 * 1024 * 1024
    ) {
      reportError(content.labels.uploadHint);
      return;
    }
    if (
      images.some(
        (file) =>
          !file.size ||
          !["image/jpeg", "image/png"].includes(file.type),
      )
    ) {
      reportError(content.labels.uploadHint);
      return;
    }
    busy.current = true;
    setPending(true);
    setError((current) => ({ ...current, message: "" }));
    try {
      const result = await submitPrivateLabelProject(data);
      if (result.success) {
        if (result.analyticsInterest) reportEnquiryEvent("generate_lead", result.analyticsInterest);
        setSuccess(true);
      } else reportError(result.error);
    } catch {
      reportError(content.labels.error);
    } finally {
      turnstileRef.current?.reset();
      busy.current = false;
      setPending(false);
    }
  };
  return (
    <>
      <div role="status" aria-atomic="true">
        {success ? (
          <div ref={successRef} className={styles.formSuccess} tabIndex={-1}>
            <span aria-hidden="true">✓</span>
            <p>{content.final.success}</p>
          </div>
        ) : null}
      </div>
      {!success ? (
        <form className={styles.projectForm} onSubmit={submit}>
          <FormGuardFields />
          <p className={styles.formHint}>{content.formFields.requiredHint}</p>
          <fieldset disabled={pending}>
            <legend>{content.final.detailsTitle}</legend>
            <div className={styles.formGrid}>
              <label htmlFor="project-name">
                <span>
                  {content.formFields.name} <span aria-hidden="true">*</span>
                </span>
                <input
                  id="project-name"
                  name="fullName"
                  autoComplete="name"
                  maxLength={120}
                  required
                />
              </label>
              <label htmlFor="project-email">
                <span>
                  {content.formFields.email} <span aria-hidden="true">*</span>
                </span>
                <input
                  id="project-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </label>
              <label htmlFor="project-phone">
                {content.formFields.phone}
                <input
                  id="project-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={80}
                />
              </label>
              <label htmlFor="project-spoken">
                <span>
                  {content.formFields.spoken} <span aria-hidden="true">*</span>
                </span>
                <select id="project-spoken" name="spoken" defaultValue="" required>
                  <option value="" disabled>
                    {content.formFields.choose}
                  </option>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset disabled={pending}>
            <legend>{content.final.choicesTitle}</legend>
            <div className={styles.formGrid}>
              <label htmlFor="project-packaging">
                {content.formFields.packaging}
                <select id="project-packaging" name="packaging" defaultValue="">
                  <option value="">{content.formFields.undecided}</option>
                  {[
                    content.packaging.paperTitle,
                    ...content.packaging.types.map((type) => type.title),
                  ].map((title, index) => (
                    <option key={index} value={index === 0 ? initial.packaging.paperTitle : initial.packaging.types[index - 1].title}>{title}</option>
                  ))}
                </select>
              </label>
              <label htmlFor="project-bottle">
                {content.formFields.bottle}
                <input id="project-bottle" name="bottle" maxLength={120} />
              </label>
              <label htmlFor="project-cap">
                {content.formFields.cap}
                <input id="project-cap" name="cap" maxLength={120} />
              </label>
              <label htmlFor="project-finish">
                {content.formFields.finish}
                <select id="project-finish" name="finish" defaultValue="">
                  <option value="">{content.formFields.undecided}</option>
                  {content.components.finishes.map((finish, index) => (
                    <option key={index} value={initial.components.finishes[index].title}>{finish.title}</option>
                  ))}
                </select>
              </label>
              <label htmlFor="project-fragrance">
                {content.formFields.fragrance}
                <select
                  id="project-fragrance"
                  name="fragrance"
                  defaultValue={initial.formFields.undecided}
                >
                  {[
                    ...content.fragrance.routes.map((route) => route.title),
                    content.formFields.undecided,
                  ].map((title, index) => (
                    <option key={index} value={initial.fragrance.routes[index]?.title ?? initial.formFields.undecided}>{title}</option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset disabled={pending}>
            <legend>{content.final.notesTitle}</legend>
            <label htmlFor="project-notes">
              {content.formFields.notes}
              <textarea id="project-notes" name="notes" rows={5} maxLength={3500} />
            </label>
            <label htmlFor="project-inspiration">
              {content.formFields.images}
              <span id="upload-hint" className={styles.formHint}>
                {content.labels.uploadHint}
              </span>
              <input
                id="project-inspiration"
                name="inspiration"
                type="file"
                multiple
                accept="image/jpeg,image/png"
                aria-describedby="upload-hint"
              />
            </label>
          </fieldset>
          <p className={styles.formHint}>
            {content.labels.privacy}{" "}
            <Link href="/privacy-policy">{content.formFields.privacy}</Link>
          </p>
          {error.message ? (
            <p ref={errorRef} className={styles.formError} role="alert" tabIndex={-1}>
              {error.message}
            </p>
          ) : null}
          <p className={styles.formStatus} role="status">
            {pending ? content.labels.sending : ""}
          </p>
          <TurnstileField ref={turnstileRef} onVerifiedChange={setVerified} disabled={pending} />
          <button className={styles.primaryButton} type="submit" disabled={pending || !verified}>
            {pending ? content.labels.sending : content.final.submit}
            <ArrowIcon />
          </button>
        </form>
      ) : null}
    </>
  );
}
