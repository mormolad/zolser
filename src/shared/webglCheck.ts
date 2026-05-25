export function isWebGL2Available(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!canvas.getContext('webgl2');
  } catch {
    return false;
  }
}

export function redirectIfNoWebGL(): void {
  if (!isWebGL2Available()) {
    window.location.href = '/accessible.html';
  }
}
