const VIDEO_TRIGGER = "[data-project-video-play]";

const loadVideo = (trigger: HTMLAnchorElement): void => {
  const container = trigger.closest<HTMLElement>("[data-project-video]");
  const player = container?.querySelector<HTMLVideoElement>(
    "[data-project-video-player]",
  );
  const src = trigger.dataset.videoSrc;
  const type = trigger.dataset.videoType;

  if (!player || !src) return;

  if (type) {
    const source = document.createElement("source");

    source.src = src;
    source.type = type;
    player.append(source);
  } else {
    player.src = src;
  }

  player.preload = "auto";
  player.muted = false;
  player.classList.remove("hidden");
  trigger.hidden = true;
  player.load();
  void player.play().catch(() => undefined);
};

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const target = event.target;

  if (!(target instanceof Element)) return;

  const trigger = target.closest<HTMLAnchorElement>(VIDEO_TRIGGER);

  if (!trigger) return;

  event.preventDefault();
  loadVideo(trigger);
});
