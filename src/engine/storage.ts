/** localStorage puede lanzar (ventana privada, datos bloqueados): la app sigue sin recordar. */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // sin almacenamiento: la preferencia dura hasta cerrar la página
  }
}
