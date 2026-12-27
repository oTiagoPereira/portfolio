const STORAGE_KEY = "hasVisited";
const VISITED_EVENT = "portfolio:visited";

// O navegador lança SecurityError ao acessar o storage quando os cookies estão bloqueados.
export function hasVisited() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function markVisited() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {}
  window.dispatchEvent(new Event(VISITED_EVENT));
}

// Executa o callback quando a abertura termina, ou na hora se ela já foi vista.
export function onVisited(callback: () => void) {
  if (hasVisited()) {
    callback();
    return () => {};
  }

  window.addEventListener(VISITED_EVENT, callback, { once: true });
  return () => window.removeEventListener(VISITED_EVENT, callback);
}
