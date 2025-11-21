// frontend/src/assets/home.js
// Utilities used by the home page (ScrollReveal helpers + simple form/menu helpers)
//
// Conçu pour être importé depuis le code source (src), compatible avec les bundlers (Vite/CRA).

import ScrollReveal from "scrollreveal";

/**
 * Initialise et lance les révélations ScrollReveal.
 * Retourne l'instance ScrollReveal créée (ou null si non disponible).
 *
 * Usage:
 * const sr = revealSections();
 * // plus tard: sr && sr.clean(selector) ou sr && sr.destroy()
 */
export function revealSections(opts = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  const defaults = {
    distance: "20px",
    duration: 700,
    easing: "ease-in-out",
    reset: false,
  };

  const globalConfig = { ...defaults, ...(opts.global || {}) };

  const sr = ScrollReveal(globalConfig);

  // hero
  sr.reveal(".hero-content", {
    delay: 200,
    distance: opts.hero?.distance ?? "50px",
    origin: opts.hero?.origin ?? "bottom",
    duration: opts.hero?.duration ?? 800,
    easing: opts.hero?.easing ?? "ease-out",
    reset: opts.hero?.reset ?? false,
  });

  // itineraire cards (grille)
  sr.reveal(".itineraire-card, .itineraire-grid > *", {
    interval: opts.cards?.interval ?? 100,
    distance: opts.cards?.distance ?? "30px",
    origin: opts.cards?.origin ?? "bottom",
    duration: opts.cards?.duration ?? 600,
    easing: opts.cards?.easing ?? "ease-out",
    reset: opts.cards?.reset ?? true,
  });

  // sections de contact/partners/future
  sr.reveal(".contact-section, .partners-section, .future-section", {
    delay: opts.sections?.delay ?? 100,
    distance: opts.sections?.distance ?? "40px",
    origin: opts.sections?.origin ?? "bottom",
    duration: opts.sections?.duration ?? 700,
    easing: opts.sections?.easing ?? "ease-out",
    reset: opts.sections?.reset ?? true,
  });

  return sr;
}

/**
 * Toggle du menu avec animation "out".
 *
 * Signature :
 * toggleMenu(menuState, setMenuState, setAnimatingOut, options?)
 *
 * - menuState: boolean actuel
 * - setMenuState: setter (fonction) pour changer l'état du menu
 * - setAnimatingOut: setter (fonction) pour une variable locale d'animation (optionnel)
 * - options: { timeout: number } (optionnel)
 */
export function toggleMenu(menuState, setMenuState, setAnimatingOut, options = {}) {
  const timeout = typeof options.timeout === "number" ? options.timeout : 400;

  if (typeof setMenuState !== "function") return;

  if (menuState) {
    if (typeof setAnimatingOut === "function") {
      setAnimatingOut(true);
      window.setTimeout(() => {
        setMenuState(false);
        setAnimatingOut(false);
      }, timeout);
    } else {
      window.setTimeout(() => {
        setMenuState(false);
      }, timeout);
    }
  } else {
    setMenuState(true);
  }
}

/**
 * Handler d'input contrôlé (stateless).
 * Utiliser: onChange={e => handleInputChange(e, setFormData)}
 */
export function handleInputChange(e, setFormData) {
  if (typeof setFormData !== "function") return;
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
}

/**
 * Handler de submit générique.
 *
 * Signature: handleSubmit(e, setFormData, options?)
 * - e: event
 * - setFormData: setter pour reset du formulaire (optionnel)
 * - options: { onSubmit: function(formValues), getFormValues: function() } (optionnel)
 */
export function handleSubmit(e, setFormData, options = {}) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  const { onSubmit, getFormValues } = options;

  let formValues = null;
  if (typeof getFormValues === "function") {
    try {
      formValues = getFormValues();
    } catch (err) {
      formValues = null;
    }
  }

  if (typeof onSubmit === "function") {
    try {
      onSubmit(formValues);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("handleSubmit: onSubmit callback threw", err);
    }
  } else {
    // fallback
    // eslint-disable-next-line no-console
    console.log("Form submitted:", formValues);
    try {
      alert("Merci pour votre message !");
    } catch (err) {
      // ignore environments without alert
    }
  }

  if (typeof setFormData === "function") {
    setFormData({ name: "", email: "", message: "" });
  }
}