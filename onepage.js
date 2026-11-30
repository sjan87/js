(() => {
  // =========================================================
  // ELEMENTE
  // =========================================================

  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const navLinks = [...document.querySelectorAll(".main-nav a")];

  // Galerie "By continent"
  const continentButtons = [
    ...document.querySelectorAll(".region-card[data-region]")
  ];
  const continentExplorer = document.getElementById("continent-explorer");
  const continentTitle = document.getElementById("continent-explorer-title");
  const continentCountryList = document.getElementById("continent-country-list");
  const continentHint = document.getElementById("continent-gallery-hint");
  const continentGrid = document.getElementById("continent-photo-grid");
  const continentCards = continentGrid
    ? [...continentGrid.querySelectorAll(".photo-card")]
    : [];

  // Galerie "By theme"
  const themeButtons = [
    ...document.querySelectorAll(".region-card[data-theme]")
  ];
  const themePhotoTemplate = document.getElementById("theme-hiking-photos");
  const themePhotos = themePhotoTemplate
    ? [...themePhotoTemplate.content.querySelectorAll(".photo-card")]
    : [];

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxGpxDownload = document.getElementById("lightbox-gpx-download");
  const lightboxClose = document.querySelector(".lightbox__close");
  const lightboxPrev = document.querySelector(".lightbox__prev");
  const lightboxNext = document.querySelector(".lightbox__next");

  let activePhotos = [];
  let activeIndex = 0;


  // =========================================================
  // ALLGEMEINE FUNKTIONEN
  // =========================================================

  // Aktuelles Jahr im Footer
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Zurück nach oben
  const backTop = document.querySelector(".back-top");

  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth"
      });
    });
  }


  // =========================================================
  // NAVIGATION / MOBILES MENÜ
  // =========================================================

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      nav.classList.toggle("is-open", isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }


  // =========================================================
  // HILFSFUNKTIONEN FÜR DIE GALERIEN
  // =========================================================

  function scrollToExplorer(explorer) {
    if (!explorer) return;

    explorer.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function closeExplorer(explorer, buttons) {
    if (explorer) {
      explorer.hidden = true;
    }

    buttons.forEach(button => {
      button.setAttribute("aria-expanded", "false");
    });
  }

  function hideCards(cards) {
    cards.forEach(card => {
      card.classList.remove("is-visible");
    });
  }


  // =========================================================
  // BY CONTINENT
  // =========================================================

  // Länder einer Region ermitteln
  function getCountryNames(region) {
    return [
      ...new Set(
        continentCards
          .filter(card => card.dataset.region === region)
          .map(card => card.dataset.country)
          .filter(Boolean)
      )
    ];
  }

  // Fotos eines Landes anzeigen
  function selectCountry(country, region) {
    if (!continentGrid || !continentHint) return;

    continentCountryList
      .querySelectorAll(".country-chip")
      .forEach(button => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.country === country)
        );
      });

    let visibleCount = 0;

    continentCards.forEach(card => {
      const isVisible =
        card.dataset.region === region &&
        card.dataset.country === country;

      card.classList.toggle("is-visible", isVisible);

      if (isVisible) {
        visibleCount++;
      }
    });

    continentHint.textContent = visibleCount
      ? `${visibleCount} photo${visibleCount === 1 ? "" : "s"} from ${country}. Select a photo to view it larger.`
      : "No photos available yet.";
  }

  // Region öffnen oder schliessen
  continentButtons.forEach(button => {
    button.addEventListener("click", () => {
      const region = button.dataset.region;
      const alreadyOpen =
        button.getAttribute("aria-expanded") === "true";

      // Bereits geöffnete Region schliessen
      if (alreadyOpen) {
        closeExplorer(continentExplorer, continentButtons);
        hideCards(continentCards);
        return;
      }

      // Andere Regionen zurücksetzen
      continentButtons.forEach(item => {
        item.setAttribute("aria-expanded", "false");
      });

      button.setAttribute("aria-expanded", "true");

      if (!continentExplorer || !continentTitle || !continentCountryList) {
        return;
      }

      continentExplorer.hidden = false;
      continentTitle.textContent = region;

      // Länder-Auswahl zurücksetzen
      continentCountryList.replaceChildren();

      hideCards(continentCards);

      if (continentHint) {
        continentHint.textContent =
          "Select a country to see its photographs.";
      }

      // Länder-Buttons erstellen
      const countries = getCountryNames(region);

      countries.forEach((country, index) => {
        const chip = document.createElement("button");

        chip.type = "button";
        chip.className = "country-chip";
        chip.dataset.country = country;
        chip.setAttribute("aria-pressed", "false");
        chip.textContent = country;

        chip.addEventListener("click", () => {
          selectCountry(country, region);
        });

        continentCountryList.append(chip);

        // Erstes Land automatisch auswählen
        if (index === 0) {
          selectCountry(country, region);
        }
      });

      scrollToExplorer(continentExplorer);
    });
  });

  // Continent-Explorer schliessen
  const closeContinentButton = document.getElementById(
    "close-continent-explorer"
  );

  if (closeContinentButton) {
    closeContinentButton.addEventListener("click", () => {
      closeExplorer(continentExplorer, continentButtons);
      hideCards(continentCards);
    });
  }


  // =========================================================
  // BY THEME
  // =========================================================

  // Ein Klick auf eine Themen-Kachel startet direkt die Diashow.
  themeButtons.forEach(button => {
    button.addEventListener("click", () => {
      const theme = button.dataset.theme;
      const matchingPhotos = themePhotos.filter(
        card => card.dataset.theme === theme
      );

      if (!matchingPhotos.length || !lightbox) return;

      // Kontinent-Explorer schliessen und Auswahl zurücksetzen.
      closeExplorer(continentExplorer, continentButtons);
      hideCards(continentCards);

      continentButtons.forEach(item => {
        item.setAttribute("aria-expanded", "false");
      });

      themeButtons.forEach(item => {
        item.setAttribute("aria-expanded", String(item === button));
      });

      activePhotos = matchingPhotos;
      showPhoto(0);

      if (!lightbox.open) {
        lightbox.showModal();
      }
    });
  });


  // =========================================================
  // LIGHTBOX
  // =========================================================

  function showPhoto(index) {
    if (!activePhotos.length || !lightboxImage || !lightboxCaption) {
      return;
    }

    // Am Anfang und Ende der Galerie weiterblättern
    activeIndex = (index + activePhotos.length) % activePhotos.length;

    const card = activePhotos[activeIndex];
    const image = card.querySelector("img");
    const heading = card.querySelector("h3");

    if (!image) return;

    lightboxImage.src = image.dataset.full || image.src;
    lightboxImage.alt = image.alt;

    lightboxCaption.textContent = heading
      ? heading.textContent
      : image.alt;

    // GPX-Download nur für Fotos aus den Theme-Sammlungen anzeigen.
    if (lightboxGpxDownload) {
      const gpxFile = card.dataset.gpx;
      lightboxGpxDownload.hidden = !gpxFile;

      if (gpxFile) {
        lightboxGpxDownload.href = gpxFile;
        lightboxGpxDownload.setAttribute(
          "download",
          gpxFile.split("/").pop()
        );
      } else {
        lightboxGpxDownload.removeAttribute("href");
      }
    }
  }

  // Klicks auf Fotos in der Kontinent-Galerie
  [continentGrid]
    .filter(Boolean)
    .forEach(grid => {
      grid.addEventListener("click", event => {
        const trigger = event.target.closest(".photo-open");

        if (!trigger) return;

        const card = trigger.closest(".photo-card");

        if (!card || !card.classList.contains("is-visible")) {
          return;
        }

        // Nur sichtbare Fotos aus der angeklickten Galerie verwenden
        activePhotos = [
          ...grid.querySelectorAll(".photo-card.is-visible")
        ];

        const photoIndex = activePhotos.indexOf(card);

        if (photoIndex === -1) return;

        showPhoto(photoIndex);

        if (lightbox && !lightbox.open) {
          lightbox.showModal();
        }
      });
    });

  // Lightbox schliessen
  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", () => {
      lightbox.close();
    });
  }

  // Vorheriges Foto
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => {
      showPhoto(activeIndex - 1);
    });
  }

  // Nächstes Foto
  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => {
      showPhoto(activeIndex + 1);
    });
  }

  // Klick ausserhalb des Bildes schliesst die Lightbox
  if (lightbox) {
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // Pfeiltasten links und rechts
  document.addEventListener("keydown", event => {
    if (!lightbox || !lightbox.open) return;

    if (event.key === "ArrowLeft") {
      showPhoto(activeIndex - 1);
    }

    if (event.key === "ArrowRight") {
      showPhoto(activeIndex + 1);
    }
  });


  // =========================================================
  // AKTIVEN NAVIGATIONSPUNKT BEIM SCROLLEN MARKIEREN
  // =========================================================

  const sections = ["home", "photos", "about"]
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        }
      });
    }, {
      rootMargin: "-35% 0px -55% 0px"
    });

    sections.forEach(section => {
      observer.observe(section);
    });
  }

})();