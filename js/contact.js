const messages = {
  en: {
    ready: "READY TO CONNECT.",
    prepared: "MESSAGE PREPARED.",
    preparedDetail: "Your email app should open. Send the prepared message there to complete delivery.",
    accepted: "THANK YOU FOR REACHING OUT.",
    sending: "SENDING TO THE CONFIGURED FORM SERVICE…",
    invalid: "CHECK THE REQUIRED FIELDS.",
    notConfigured: "CONTACT IS NOT CONFIGURED. Add your email address or an HTTPS form endpoint.",
    failed: "MESSAGE NOT ACCEPTED. Please try again or use the email option.",
    formUnavailable: "FORM SERVICE UNAVAILABLE. Please try again or use the email option."
  },
  si: {
    ready: "සම්බන්ධ වීමට සූදානම්.",
    prepared: "පණිවිඩය සකස් කර ඇත.",
    preparedDetail: "ඔබගේ විද්‍යුත් තැපැල් යෙදුම විවෘත විය යුතුය. යැවීම සම්පූර්ණ කිරීමට එහි සකස් කළ පණිවිඩය යවන්න.",
    accepted: "ඔබ සම්බන්ධ වීම ගැන ස්තුතියි.",
    sending: "වින්‍යාස කළ පෝරම සේවාවට යවමින්…",
    invalid: "අවශ්‍ය සියලු ක්ෂේත්‍ර පරීක්ෂා කරන්න.",
    notConfigured: "සම්බන්ධතා පෝරමය සකසා නැත. ඊමේල් ලිපිනයක් හෝ HTTPS පෝරම අන්ත ලක්ෂ්‍යයක් එක් කරන්න.",
    failed: "පණිවිඩය පිළිගත්තේ නැත. නැවත උත්සාහ කරන්න හෝ ඊමේල් විකල්පය භාවිතා කරන්න.",
    formUnavailable: "පෝරම සේවාව ලබාගත නොහැක. නැවත උත්සාහ කරන්න හෝ ඊමේල් විකල්පය භාවිතා කරන්න."
  }
};

export function initContact() {
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-contact-status]");
  if (!form || !status) return;

  const submitButton = form.querySelector('[type="submit"]');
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

  const emailMessage = () => {
    const recipient = form.dataset.mailtoRecipient?.trim();
    if (
      !recipient ||
      recipient.includes("replace-with-your-email") ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)
    ) return false;

    const fields = new FormData(form);
    const subject = String(fields.get("subject") ?? "").trim();
    const body = [
      `Name: ${String(fields.get("name") ?? "").trim()}`,
      `Email: ${String(fields.get("email") ?? "").trim()}`,
      "",
      String(fields.get("message") ?? "").trim()
    ].join("\n");
    const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    return true;
  };

  const submitToService = async (endpoint) => {
    let url;
    try {
      url = new URL(endpoint, window.location.href);
    } catch {
      setStatus("notConfigured");
      return;
    }

    if (url.protocol !== "https:") {
      setStatus("notConfigured");
      return;
    }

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
        return;
      }

      setStatus("failed");
    } catch {
      setStatus("formUnavailable");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("invalid");
      return;
    }

    const endpoint = form.dataset.externalFormAction?.trim();
    if (endpoint) {
      void submitToService(endpoint);
      return;
    }

    if (!emailMessage()) {
      setStatus("notConfigured");
      return;
    }

    setStatus("prepared", "preparedDetail");
  });

  document.addEventListener("site:languagechange", () => {
    setStatus(currentStatus, currentDetail);
  });

  setStatus("ready");
}
