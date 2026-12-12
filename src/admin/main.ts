import '../styles/main.css';
import { appConfig } from '../config/app.config';
import { eventConfig } from '../config/event.config';
import { AppError, toFriendlyMessage } from '../domain/errors';
import type { AdminReport } from '../domain/admin-report';
import { AdminSession } from '../services/admin-session';
import { MockAdminRepository } from '../services/admin-repository';
import { createAdminRepository } from '../services/repository-factory';
import { query } from '../ui/dom';
import { applyMotionPreference } from '../ui/motion-preference';
import { AdminDashboard, type DashboardFormatters } from './dashboard-view';
import { createLoginView } from './login-view';

/** Composition root del panel de organización (/organizacion). */
const bootstrap = async (): Promise<void> => {
  applyMotionPreference();
  const root = query(document, '#app');
  const repository = createAdminRepository(appConfig);
  const session = new AdminSession(appConfig.adminSessionKey);

  const dateTime = new Intl.DateTimeFormat(eventConfig.locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: eventConfig.timeZone,
  });
  const time = new Intl.DateTimeFormat(eventConfig.locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: eventConfig.timeZone,
  });
  const format: DashboardFormatters = {
    dateTime: (iso) => (iso ? dateTime.format(new Date(iso)) : ''),
    time: (iso) => time.format(new Date(iso)),
  };

  const showDashboard = (key: string, report: AdminReport) => {
    const dashboard = new AdminDashboard(report, {
      babyName: eventConfig.babyName,
      format,
      loadReport: () => repository.getReport(key),
      onLogout: () => {
        session.clear();
        showLogin(null);
      },
    });
    root.replaceChildren(dashboard.element);
    window.scrollTo(0, 0);
  };

  const showLogin = (initialError: string | null) => {
    root.replaceChildren(
      createLoginView({
        babyName: eventConfig.babyName,
        initialError,
        demoHint: appConfig.dataSource === 'mock' ? `Modo demostración: la clave es "${MockAdminRepository.DEMO_KEY}"` : null,
        onSubmit: async (key, remember) => {
          const report = await repository.getReport(key);
          session.save(key, remember);
          showDashboard(key, report);
        },
      }),
    );
  };

  // Si la clave quedó guardada, se entra directo.
  const savedKey = session.load();
  if (!savedKey) return showLogin(null);
  root.innerHTML = '<p class="grid min-h-dvh place-items-center font-display text-3xl text-berry-500">Cargando… 🍓</p>';
  try {
    showDashboard(savedKey, await repository.getReport(savedKey));
  } catch (error) {
    if (error instanceof AppError && error.code === 'UNAUTHORIZED') session.clear();
    showLogin(toFriendlyMessage(error));
  }
};

void bootstrap();
