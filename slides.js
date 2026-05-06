(function () {
  const deck = document.querySelector("[data-deck]");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progress = document.querySelector("[data-progress]");
  const currentSlide = document.querySelector("[data-current-slide]");
  const totalSlides = document.querySelector("[data-total-slides]");
  const previousButton = document.querySelector("[data-previous]");
  const nextButton = document.querySelector("[data-next]");
  const notesToggle = document.querySelector("[data-toggle-notes]");
  const fullscreenToggle = document.querySelector("[data-toggle-fullscreen]");

  let activeIndex = getIndexFromHash();

  function getIndexFromHash() {
    const requestedSlide = Number(window.location.hash.replace("#slide-", ""));

    if (
      Number.isInteger(requestedSlide) &&
      requestedSlide >= 1 &&
      requestedSlide <= slides.length
    ) {
      return requestedSlide - 1;
    }

    return 0;
  }

  function render() {
    const slideNumber = activeIndex + 1;
    const progressPercent =
      slides.length === 1 ? 100 : (activeIndex / (slides.length - 1)) * 100;

    slides.forEach((slide, index) => {
      const isActive = index === activeIndex;

      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-before", index < activeIndex);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    currentSlide.textContent = String(slideNumber);
    totalSlides.textContent = String(slides.length);
    progress.style.width = `${progressPercent}%`;
    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === slides.length - 1;

    if (window.location.hash !== `#slide-${slideNumber}`) {
      history.replaceState(null, "", `#slide-${slideNumber}`);
    }
  }

  function goToSlide(index) {
    activeIndex = Math.min(Math.max(index, 0), slides.length - 1);
    render();
  }

  function toggleNotes() {
    const notesAreVisible = !deck.classList.contains("show-notes");

    deck.classList.toggle("show-notes", notesAreVisible);
    notesToggle.setAttribute("aria-pressed", String(notesAreVisible));
    notesToggle.textContent = notesAreVisible ? "Hide notes" : "Show notes";
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      return;
    }

    document.exitFullscreen?.();
  }

  function handleKeydown(event) {
    const key = event.key.toLowerCase();

    if (["arrowright", "pagedown", " "].includes(key)) {
      event.preventDefault();
      goToSlide(activeIndex + 1);
      return;
    }

    if (["arrowleft", "pageup", "backspace"].includes(key)) {
      event.preventDefault();
      goToSlide(activeIndex - 1);
      return;
    }

    if (key === "home") {
      event.preventDefault();
      goToSlide(0);
      return;
    }

    if (key === "end") {
      event.preventDefault();
      goToSlide(slides.length - 1);
      return;
    }

    if (key === "n") {
      event.preventDefault();
      toggleNotes();
      return;
    }

    if (key === "f") {
      event.preventDefault();
      toggleFullscreen();
    }
  }

  previousButton.addEventListener("click", () => goToSlide(activeIndex - 1));
  nextButton.addEventListener("click", () => goToSlide(activeIndex + 1));
  notesToggle.addEventListener("click", toggleNotes);
  fullscreenToggle.addEventListener("click", toggleFullscreen);
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("hashchange", () => goToSlide(getIndexFromHash()));

  render();
})();
