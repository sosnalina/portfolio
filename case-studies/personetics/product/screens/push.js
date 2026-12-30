// The lock screen with one push: the library's Lock screen, unchanged. data: a "push" set. options: { interactive, onOpen }.
import { ui, finish } from "./parts.js";
export function pushScreen(data, options = {}) {
  const screen = ui().LockScreen({ wallpaperSrc: data.wallpaper, notification: data.notification });
  if (options.onOpen) screen._pui.notification.addEventListener("click", options.onOpen);
  return finish(screen, options);
}
