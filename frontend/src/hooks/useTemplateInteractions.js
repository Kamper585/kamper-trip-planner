import { useEffect, useRef, useCallback } from "react";

/**
 * Hook - Mode contrôlé.
 *
 * Usage (mode contrôlé) :
 *   const [menuOpen, setMenuOpen] = useState(false);
 *   const toggleMenu = useTemplateInteractions(menuOpen, setMenuOpen);
 *
 * Comportement :
 * - supprime 'is-preload' sur #page-wrapper après le load (si présent)
 * - ajoute/retire 'is-mobile' sur <body> selon la largeur fenêtre (<=736px)
 * - synchronise la classe 'is-menu-visible' sur <body> avec l'état menuOpen
 * - intercepte les clics sur <a href="#menu"> pour faire un toggle (preventDefault)
 * - ferme le menu si on clique en dehors de #menu ou si on appuie sur Escape
 * - protège contre les toggles trop rapides (lock ~350ms)
 *
 * Le hook ne crée pas d'état interne : il fonctionne en mode contrôlé
 * et retourne la fonction toggleMenu à utiliser depuis le composant appelant.
 */
export default function useTemplateInteractions(menuOpen, setMenuOpen) {
  const menuOpenRef = useRef(Boolean(menuOpen));
  const setMenuOpenRef = useRef(setMenuOpen);
  const lockedRef = useRef(false);
  const timeoutRef = useRef(null);

  // Garder les refs à jour pour que les handlers utilisent les valeurs les plus récentes
  useEffect(() => {
    menuOpenRef.current = Boolean(menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpenRef.current = setMenuOpen;
  }, [setMenuOpen]);

  // lock helper (évite les toggles rapides)
  const lock = useCallback((t = 350) => {
    lockedRef.current = true;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      lockedRef.current = false;
      timeoutRef.current = null;
    }, t);
  }, []);

  // toggle renvoyé au composant
  const toggleMenu = useCallback(() => {
    if (lockedRef.current) return;
    const setter = setMenuOpenRef.current;
    if (typeof setter === "function") {
      setter(prev => !prev);
      lock();
    }
  }, [lock]);

  // Synchroniser la classe body 'is-menu-visible' avec menuOpen
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (menuOpen) document.body.classList.add("is-menu-visible");
    else document.body.classList.remove("is-menu-visible");
  }, [menuOpen]);

  // Effet principal : listeners load/resize/click/keyup
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const pageWrapper = document.getElementById("page-wrapper");
    const menu = document.getElementById("menu");

    const isMobileQuery = () => window.innerWidth <= 736;
    const updateIsMobile = () => {
      if (isMobileQuery()) document.body.classList.add("is-mobile");
      else document.body.classList.remove("is-mobile");
    };

    // retire is-preload après le load (petit timeout pour laisser les animations CSS)
    const onLoad = () => {
      setTimeout(() => {
        if (pageWrapper) pageWrapper.classList.remove("is-preload");
      }, 100);
    };
    window.addEventListener("load", onLoad);

    // responsive
    const onResize = () => updateIsMobile();
    window.addEventListener("resize", onResize);
    // initial
    updateIsMobile();

    // click global :
    // - si click sur ancre href="#menu" => preventDefault + toggle
    // - si menu ouvert et click en dehors de #menu => fermer
    const onDocumentClick = (e) => {
      try {
        // anchor toggles
        const anchor = e.target && e.target.closest && e.target.closest('a[href="#menu"]');
        if (anchor) {
          e.preventDefault();
          if (lockedRef.current) return;
          const setter = setMenuOpenRef.current;
          if (typeof setter === "function") {
            setter(prev => {
              lock();
              return !prev;
            });
          }
          return;
        }

        // si menu fermé, rien à faire
        if (!menuOpenRef.current) return;

        // ignorer clics à l'intérieur du menu
        if (menu && menu.contains(e.target)) return;

        // ignorer clics sur éléments explicitement marqués .menu-button
        if (e.target && e.target.closest && e.target.closest(".menu-button")) return;

        // fermer sinon
        if (lockedRef.current) return;
        const setter = setMenuOpenRef.current;
        if (typeof setter === "function") {
          setter(false);
          lock();
        }
      } catch (err) {
        // defensive: ignore si e.target n'est pas un élément
      }
    };
    document.addEventListener("click", onDocumentClick);

    // close button '.close' inside #menu (si présent)
    let menuCloseEl = null;
    if (menu) {
      menuCloseEl = menu.querySelector(".close");
      if (menuCloseEl) {
        const onMenuCloseClick = (e) => {
          e.preventDefault();
          if (lockedRef.current) return;
          const setter = setMenuOpenRef.current;
          if (typeof setter === "function") {
            setter(false);
            lock();
          }
        };
        menuCloseEl.addEventListener("click", onMenuCloseClick);
        // mémoriser pour cleanup
        menuCloseEl._onMenuCloseClick = onMenuCloseClick;
      }
    }

    // Escape ferme le menu
    const onKeyUp = (e) => {
      if (e.key === "Escape" && menuOpenRef.current) {
        if (lockedRef.current) return;
        const setter = setMenuOpenRef.current;
        if (typeof setter === "function") {
          setter(false);
          lock();
        }
      }
    };
    window.addEventListener("keyup", onKeyUp);

    // cleanup
    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onDocumentClick);
      window.removeEventListener("keyup", onKeyUp);

      if (menuCloseEl && menuCloseEl._onMenuCloseClick) {
        menuCloseEl.removeEventListener("click", menuCloseEl._onMenuCloseClick);
        delete menuCloseEl._onMenuCloseClick;
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
    // Nous utilisons des refs pour accéder aux dernières valeurs, donc on laisse la liste de dépendances minimale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lock]);

  return toggleMenu;
}