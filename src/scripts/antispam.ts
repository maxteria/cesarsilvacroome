interface Turnstile {
  render(el: HTMLElement, opciones: Record<string, unknown>): string;
  reset(id: string): void;
}

/** Control antispam de Cloudflare. Casi siempre es invisible para la persona. */
export function antispam(contenedor: HTMLElement) {
  let valor = '';
  let widget: string | undefined;
  let carga: Promise<void> | undefined;
  const api = () => (window as unknown as { turnstile: Turnstile }).turnstile;

  async function cargar() {
    const { turnstile: sitekey } = await (await fetch('/api/config')).json();
    if (!sitekey) return;
    await new Promise<void>((listo, fallo) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = () => listo();
      s.onerror = () => fallo(new Error('turnstile'));
      document.head.append(s);
    });
    widget = api().render(contenedor, {
      sitekey,
      language: 'es',
      appearance: 'interaction-only',
      callback: (t: string) => (valor = t),
      'expired-callback': () => (valor = ''),
    });
  }

  const preparar = () => (carga ??= cargar().catch(() => void (carga = undefined)));
  return {
    preparar,
    async token() {
      await preparar();
      for (let i = 0; !valor && widget && i < 40; i++) await new Promise((r) => setTimeout(r, 250));
      return valor;
    },
    /** Cada verificación sirve para un solo envío. */
    renovar() {
      valor = '';
      if (widget) api().reset(widget);
    },
  };
}
