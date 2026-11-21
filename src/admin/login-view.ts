import { toFriendlyMessage } from '../domain/errors';
import { html, query, toElement } from '../ui/dom';
import { icons } from '../ui/icons';

interface LoginViewDeps {
  readonly babyName: string;
  readonly onSubmit: (key: string, remember: boolean) => Promise<void>;
  readonly initialError?: string | null;
  readonly demoHint?: string | null;
}

/** Pantalla de acceso con clave (SRP: sólo captura la clave y muestra errores). */
export const createLoginView = (deps: LoginViewDeps): HTMLElement => {
  const view = toElement(html`
    <main class="px-safe pt-safe grid min-h-dvh place-items-center py-10">
      <form class="card w-full max-w-sm animate-pop p-8 text-center" novalidate>
        <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-berry-100 text-berry-500">${icons.lock('h-8 w-8')}</span>
        <h1 class="mt-4 font-display text-4xl text-berry-500">Panel de organización</h1>
        <p class="mt-2 text-ink-soft">Lista de quién reservó cada regalo para ${deps.babyName} 🍓</p>

        <label class="mt-6 block text-left">
          <span class="text-sm font-semibold">Clave de acceso</span>
          <!-- autocomplete permite que el llavero de iPhone/Google guarde la clave. -->
          <input name="key" type="password" required autocomplete="current-password" class="field mt-1" />
          <input type="text" name="username" value="organizacion" autocomplete="username" hidden />
        </label>

        <label class="mt-4 flex cursor-pointer items-center gap-2 text-left text-sm text-ink-soft">
          <input name="remember" type="checkbox" class="h-5 w-5 accent-berry-500" />
          Recordar en este dispositivo
        </label>

        <p data-error class="mt-4 hidden rounded-2xl bg-berry-100 px-4 py-3 text-sm font-semibold text-berry-700" role="alert"></p>
        ${deps.demoHint ? html`<p class="mt-4 rounded-2xl bg-honey/40 px-4 py-2 text-xs font-semibold">${deps.demoHint}</p>` : ''}

        <button type="submit" class="btn btn-primary mt-6 w-full">Entrar</button>
        <a href="/" class="mt-4 inline-block text-sm font-semibold text-leaf-700 hover:underline">← Volver a la lista de regalos</a>
      </form>
    </main>
  `);

  const form = query<HTMLFormElement>(view, 'form');
  const input = query<HTMLInputElement>(form, 'input[name="key"]');
  const errorBox = query(form, '[data-error]');
  const button = query<HTMLButtonElement>(form, 'button[type="submit"]');

  const showError = (message: string | null | undefined) => {
    errorBox.textContent = message ?? '';
    errorBox.classList.toggle('hidden', !message);
  };
  showError(deps.initialError);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const key = input.value.trim();
    if (!key) {
      showError('Ingresa la clave.');
      input.focus();
      return;
    }
    button.disabled = true;
    button.textContent = 'Verificando…';
    showError(null);
    try {
      await deps.onSubmit(key, query<HTMLInputElement>(form, 'input[name="remember"]').checked);
    } catch (error) {
      showError(toFriendlyMessage(error));
      input.select();
    } finally {
      if (view.isConnected) {
        button.disabled = false;
        button.textContent = 'Entrar';
      }
    }
  });

  return view;
};
