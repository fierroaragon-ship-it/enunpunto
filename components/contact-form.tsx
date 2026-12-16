"use client";

import Script from "next/script";
import { FormEvent, useState } from "react";
import type { content } from "@/content/site-content";

type FormCopy = (typeof content)["en"]["form"];

const requiredFields = ["name", "email", "location", "service", "privacy"] as const;

export function ContactForm({ copy }: { copy: FormCopy }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const element = event.currentTarget;
    const form = new FormData(event.currentTarget);
    const nextErrors: Record<string, string> = {};

    requiredFields.forEach((field) => {
      if (!form.get(field)) nextErrors[field] = copy.required;
    });

    const email = String(form.get("email") || "");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setStatus("sending");
    const message = Array.from(form.entries())
      .filter(([key,value]) => !["name","email","privacy","cf-turnstile-response"].includes(key) && value)
      .map(([key,value]) => key + ": " + value).join("\n");
    try {
      const response = await fetch("/api/contact", {
        method:"POST", headers:{"Content-Type":"application/json"}, redirect:"error",
        body:JSON.stringify({name:form.get("name"),email,project:"7",message,
          consent:form.has("privacy"),token:form.get("cf-turnstile-response")})
      });
      if (response.status !== 202) throw new Error();
      setStatus("success");
      element.reset();
    } catch {
      setStatus("idle");
      setErrors({send: document.documentElement.lang === "es"
        ? "Envío no confirmado. Revisa los datos y la verificación o escribe a miguel@enunpunto.com."
        : "Delivery unconfirmed. Check the fields and verification or email miguel@enunpunto.com."});
    } finally {
      (window as Window & {turnstile?:{reset:()=>void}}).turnstile?.reset();
    }
  }

  function fieldError(name: string) {
    return errors[name] ? <span className="field-error">{errors[name]}</span> : null;
  }

  return (
    <form method="post" action="/api/contact" className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label>
          {copy.labels.name}
          <input name="name" maxLength={100} autoComplete="name" aria-invalid={Boolean(errors.name)} />
          {fieldError("name")}
        </label>
        <label>
          {copy.labels.email}
          <input name="email" maxLength={254} type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} />
          {fieldError("email")}
        </label>
        <label>
          {copy.labels.phone}
          <input name="phone" maxLength={100} autoComplete="tel" />
        </label>
        <label>
          {copy.labels.language}
          <select name="language" defaultValue="">
            <option value="" disabled>Select</option>
            <option>English</option>
            <option>Español</option>
          </select>
        </label>
        <label>
          {copy.labels.location}
          <input name="location" maxLength={100} aria-invalid={Boolean(errors.location)} />
          {fieldError("location")}
        </label>
        <label>
          {copy.labels.type}
          <input name="type" maxLength={100} />
        </label>
        <label>
          {copy.labels.occupancy}
          <input name="occupancy" maxLength={100} />
        </label>
        <label>
          {copy.labels.service}
          <select name="service" defaultValue="" aria-invalid={Boolean(errors.service)}>
            <option value="" disabled>Select</option>
            {copy.serviceOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          {fieldError("service")}
        </label>
        <label>
          {copy.labels.contactMethod}
          <input name="contactMethod" maxLength={100} />
        </label>
      </div>
      <label>
        {copy.labels.message}
        <textarea maxLength={750} name="message" rows={5} />
      </label>
      <label className="privacy-check">
        <input name="privacy" type="checkbox" aria-invalid={Boolean(errors.privacy)} />
        <span>{copy.privacy}</span>
      </label>
      {fieldError("privacy")}
      <a href="/aviso-de-privacidad" target="_blank" rel="noopener">Aviso de privacidad (ES)</a>
      <div className="cf-turnstile" data-sitekey="0x4AAAAAAGzKou1fm-QaRgVz" data-action="contact" data-size="flexible" data-appearance="interaction-only" />
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" />
      {errors.send && <p role="alert">{errors.send}</p>}
      <button className="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.submit}
      </button>
      {status === "success" ? <p className="form-success" role="status">{copy.success}</p> : null}
    </form>
  );
}
