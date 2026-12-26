// Anonymous visit counts (GoatCounter). Send fixed names only, never a student's answers.
export function track(name, event = true) {
  const send = () =>
    /** @type {any} */ (window).goatcounter?.count?.({
      path: event ? name : "/" + name,
      title: name,
      event,
    });
  if (/** @type {any} */ (window).goatcounter?.count) send();
  // The counter loads in the background; if it is blocked this never runs.
  else
    document
      .querySelector("script[data-goatcounter]")
      ?.addEventListener("load", send, { once: true });
}
