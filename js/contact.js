const messages = {
  en: {
    ready: "READY TO CONNECT.",
    prepared: "MESSAGE PREPARED.",
    preparedDetail: "Your email app should open. Send the prepared message there to complete delivery.",
    copied: "MESSAGE COPIED TO CLIPBOARD.",
    copiedDetail: "Your message is formatted and ready to paste into any email or chat.",
    copiedFallback: "MESSAGE PREPARED. Use COPY MESSAGE if you want to paste it into your email app.",
    accepted: "THANK YOU FOR REACHING OUT.",
    sending: "SENDING TO THE CONFIGURED FORM SERVICE…",
    invalid: "CHECK THE REQUIRED FIELDS.",
    failed: "MESSAGE NOT ACCEPTED. Please try again or copy your message.",
    formUnavailable: "FORM SERVICE UNAVAILABLE. Please try again or copy your message."
  },
  si: {
    ready: "සම්බන්ධ වීමට සූදානම්.",
    prepared: "පණිවිඩය සකස් කර ඇත.",
    preparedDetail: "ඔබගේ විද්‍යුත් තැපැල් යෙදුම විවෘත විය යුතුය. යැවීම සම්පූර්ණ කිරීමට එහි සකස් කළ පණිවිඩය යවන්න.",
    copied: "පණිවිඩය පිටපත් කර ඇත.",
    copiedDetail: "ඔබගේ පණිවිඩය ඊමේල් හෝ පණිවිඩ යෙදුමක ඇලවීමට සූදානම්ය.",
    copiedFallback: "පණිවිඩය සකස් කර ඇත. ඔබගේ ඊමේල් යෙදුමේ ඇලවීමට COPY MESSAGE භාවිතා කරන්න.",
    accepted: "ඔබ සම්බන්ධ වීම ගැන ස්තුතියි.",
    sending: "වින්‍යාස කළ පෝරම සේවාවට යවමින්…",
    invalid: "අවශ්‍ය සියලු ක්ෂේත්‍ර පරීක්ෂා කරන්න.",
    failed: "පණිවිඩය පිළිගත්තේ නැත. නැවත උත්සාහ කරන්න හෝ පණිවිඩය පිටපත් කරන්න.",
    formUnavailable: "පෝරම සේවාව ලබාගත නොහැක. නැවත උත්සාහ කරන්න හෝ පණිවිඩය පිටපත් කරන්න."
  }
};

export function initContact() {
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-contact-status]");
  if (!form || !status) return;

  const submitButton = form.querySelector('[type="submit"]');
  const copyButton = form.querySelector("[data-copy-message]");
  const language = () => document.documentElement.lang === "si" ? "si" : "en";
  let currentStatus = "ready";
  let currentDetail = "";

  const setStatus = (key, detail = "") => {
    currentStatus = key;
    currentDetail = detail;
    status.textContent = [messages[language()][key], detail && messages[language()][detail]]
      .filter(Boolean)
      .join(" ");
  };

  const buildPayload = () => {
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const subject = String(fields.get("subject") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    const formatted = [
      `Subject: ${subject}`,
      `From: ${name} <${email}>`,
      "",
      message
    ].join("\n");
    return { name, email, subject, message, formatted };
  };

  const copyToClipboard = async (text) => {
    if (!navigator.clipboard?.writeText) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const emailMessage = () => {
    const recipient = form.dataset.mailtoRecipient?.trim();
    if (
      !recipient ||
      recipient.includes("replace-with-your-email") ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
    ) return false;

    const { name, email, subject, message } = buildPayload();
    const body = [`Name: ${name}`, `Email: ${email}`, "", message].join("\n");
    const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    return true;
  };

  const submitToService = async (endpoint) => {
    let url;
    try {
      url = new URL(endpoint, window.location.href);
    } catch {
      return false;
    }

    if (url.protocol !== "https:") return false;

    if (submitButton) submitButton.disabled = true;
    setStatus("sending");

    try {
      const response = await fetch(url, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        form.reset();
        setStatus("accepted");
        return true;
      }

      setStatus("failed");
    } catch {
      setStatus("formUnavailable");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
    return true;
  };

  copyButton?.addEventListener("click", async () => {
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("invalid");
      return;
    }

    const { formatted } = buildPayload();
    const copied = await copyToClipboard(formatted);
    setStatus(copied ? "copied" : "prepared", copied ? "copiedDetail" : "copiedFallback");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("invalid");
      return;
    }

    const endpoint = form.dataset.externalFormAction?.trim();
    if (endpoint) {
      const handled = await submitToService(endpoint);
      if (handled) return;
    }

    if (emailMessage()) {
      setStatus("prepared", "preparedDetail");
      return;
    }

    const { formatted } = buildPayload();
    const copied = await copyToClipboard(formatted);
    setStatus(copied ? "copied" : "prepared", copied ? "copiedDetail" : "copiedFallback");
  });

  document.addEventListener("site:languagechange", () => {
    setStatus(currentStatus, currentDetail);
  });

  setStatus("ready");
}
