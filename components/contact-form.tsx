"use client";

import Script from "next/script";
import { FormEvent, useState } from "react";
import type { content } from "@/content/site-content";

type FormCopy = (typeof content)["en"]["form"];

const requiredFields = ["name", "email", "service", "privacy"] as const;

export function ContactForm({ copy }: { copy: FormCopy }) {
  const [verify, setVerify] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("idle");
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
    const message = [form.get("service"), form.get("message")].filter(Boolean).join("\n");
    try {
      for (let i=0; i<60 && !new FormData(element).get("cf-turnstile-response"); i++) {
        await new Promise(resolve => setTimeout(resolve,250));
      }
      const token = new FormData(element).get("cf-turnstile-response");
      if (!token || !new FormData(element).has("privacy")) throw new Error();
      const response = await fetch("/api/contact", {
        method:"POST", signal:AbortSignal.timeout(20000), headers:{"Content-Type":"application/json"}, redirect:"error",
        body:JSON.stringify({name:form.get("name"),email,project:"7",message,
          consent:form.has("privacy"),token})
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
          {copy.labels.service}
          <select name="service" defaultValue="" aria-invalid={Boolean(errors.service)}>
            <option value="" disabled>Select</option>
            {copy.serviceOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          {fieldError("service")}
        </label>
      </div>
      <label>
        {copy.labels.message}
        <textarea maxLength={420} name="message" rows={5} />
      </label>
      <label className="privacy-check">
        <input name="privacy" type="checkbox" onChange={() => setVerify(true)} aria-invalid={Boolean(errors.privacy)} />
        <span>{copy.privacy}</span>
      </label>
      {fieldError("privacy")}
      <a href="/aviso-de-privacidad" target="_blank" rel="noopener">Aviso de privacidad (ES)</a>
      <div className="cf-turnstile" data-sitekey="0x4AAAAAAGzKou1fm-QaRgVz" data-action="contact" data-size="flexible" data-appearance="interaction-only" />
      {verify && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" />}
      {errors.send && <p role="alert">{errors.send}</p>}
      <button className="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.submit}
      </button>
      {status === "success" ? <p className="form-success" role="status">{copy.success}</p> : null}
    </form>
  );
}
