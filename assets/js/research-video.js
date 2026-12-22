document.querySelectorAll(".research figure video").forEach((video) => {
  const controls = video.parentElement.querySelector(".research-controls");
  const button = controls.querySelector("button");
  const slider = controls.querySelector("input");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Remember the reader's choice independently of pauses caused by scrolling.
  let playing = !motion.matches;
  let visible = false;
  let retried = false;

  function play() {
    video.play().catch((error) => {
      // Media failures are handled by the error event, even before play() runs.
      if (error.name === "NotAllowedError") {
        playing = false;
        button.textContent = button.dataset.play;
      }
    });
  }

  function updatePlayback() {
    if (playing && visible && !document.hidden && !video.error) {
      play();
    } else {
      video.pause();
    }
  }

  function handleError() {
    if (!video.error) return;
    if (!retried) {
      retried = true;
      video.load();
      updatePlayback();
      return;
    }
    playing = false;
    slider.disabled = true;
    button.textContent = button.dataset.retry;
  }

  video.addEventListener("error", handleError);
  if (video.error) handleError(); // Preloading can fail before this deferred script runs.
  button.addEventListener("click", () => {
    playing = video.paused || !!video.error;
    if (video.error) {
      slider.disabled = false;
      video.load();
    }
    // The visibility threshold applies only to autoplay.
    if (playing) play();
    else video.pause();
  });
  video.addEventListener("play", () => (button.textContent = button.dataset.pause));
  video.addEventListener("pause", () => {
    if (!video.error) button.textContent = button.dataset.play;
  });
  video.addEventListener("timeupdate", () => {
    if (video.duration) slider.value = (100 * video.currentTime) / video.duration;
  });
  slider.addEventListener("input", () => {
    playing = false;
    video.pause();
    if (video.duration) video.currentTime = (slider.valueAsNumber / 100) * video.duration;
  });

  motion.addEventListener("change", () => {
    if (motion.matches) {
      playing = false;
      updatePlayback();
    }
  });
  document.addEventListener("visibilitychange", updatePlayback);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.intersectionRatio >= 0.4 || (entry.isIntersecting && !video.paused);
      updatePlayback();
    },
    { threshold: [0, 0.4] }
  );
  observer.observe(video);
  video.controls = false;
  controls.hidden = false;
});
