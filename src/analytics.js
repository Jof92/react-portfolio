import { supabaseAnonKey, supabaseUrl, supabaseConfigured } from './supabaseClient.js';

const CONSENT_KEY = 'portfolio-analytics-consent';
const SESSION_KEY = 'portfolio-analytics-session';

export function startAnalytics() {
  showPrivacyInfo();
  if (!supabaseConfigured) return;
  let optedOut = false;
  try { optedOut = localStorage.getItem(CONSENT_KEY) === 'no'; } catch {}
  if (!optedOut) beginTracking();

  function showPrivacyInfo() {
    if (document.querySelector('.analytics-info-trigger')) return;
    const container = document.createElement('div');
    container.className = 'analytics-info';
    container.innerHTML = `
      <button class="analytics-info-trigger" type="button" aria-label="Informações de privacidade" aria-expanded="false">i</button>
      <section class="analytics-info-popover" id="analytics-info-popover" aria-label="Informações de privacidade" hidden>
        <button class="analytics-info-close" type="button" aria-label="Fechar">×</button>
        <p data-pt="Este portfólio mede visitas, tempo na página, cliques e localização aproximada por IP. Não solicita GPS nem armazena o IP." data-en="This portfolio measures visits, time on page, clicks, and approximate location from IP. It does not request GPS or store the IP.">Este portfólio mede visitas, tempo na página, cliques e localização aproximada por IP. Não solicita GPS nem armazena o IP.</p>
        <a href="/privacidade.html" data-pt="Privacidade e opção de recusa" data-en="Privacy and opt-out">Privacidade e opção de recusa</a>
      </section>`;
    let language = 'pt';
    try { language = localStorage.getItem('portfolio-language') === 'en' ? 'en' : 'pt'; } catch {}
    container.querySelectorAll('[data-pt][data-en]').forEach(element => {
      element.textContent = element.dataset[language];
    });
    document.body.append(container);
    const trigger = container.querySelector('.analytics-info-trigger');
    const popover = container.querySelector('.analytics-info-popover');
    const close = () => { popover.hidden = true; trigger.setAttribute('aria-expanded', 'false'); };
    trigger.addEventListener('click', () => {
      const open = popover.hidden;
      popover.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    });
    container.querySelector('.analytics-info-close').addEventListener('click', close);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  function beginTracking() {
    if (window.__portfolioAnalyticsStarted) return;
    window.__portfolioAnalyticsStarted = true;
    let sessionKey = sessionStorage.getItem(SESSION_KEY);
    if (!sessionKey) {
      sessionKey = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, sessionKey);
      sessionStorage.setItem('portfolio-analytics-clicks', '0');
      sessionStorage.setItem('portfolio-analytics-started', String(Date.now()));
    }
    let startedAt = Number(sessionStorage.getItem('portfolio-analytics-started'));
    if (!startedAt) { startedAt = Date.now(); sessionStorage.setItem('portfolio-analytics-started', String(startedAt)); }
    let clickCount = Number(sessionStorage.getItem('portfolio-analytics-clicks')) || 0;
    let lastSentSecond = 0;
    const path = `${location.pathname}${location.hash}`.slice(0, 180);
    const send = (eventType, targetLabel = null, keepalive = false) => {
      const durationSeconds = Math.floor((Date.now() - startedAt) / 1000);
      if (eventType === 'heartbeat' && durationSeconds - lastSentSecond < 15) return;
      lastSentSecond = durationSeconds;
      fetch(`${supabaseUrl}/functions/v1/track-visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
        body: JSON.stringify({ sessionKey, eventType, targetLabel, durationSeconds, clickCount, pagePath: path }),
        keepalive,
      }).catch(() => {});
    };

    send('page_view');
    document.addEventListener('click', event => {
      const target = event.target.closest('a, button, [role="button"]');
      if (!target) return;
      clickCount += 1;
      sessionStorage.setItem('portfolio-analytics-clicks', String(clickCount));
      const label = (target.getAttribute('aria-label') || target.innerText || target.getAttribute('href') || 'interaction').trim().replace(/\s+/g, ' ').slice(0, 100);
      send('click', label);
    }, { passive: true });
    const timer = window.setInterval(() => send('heartbeat'), 15000);
    const end = () => send('session_end', null, true);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send('heartbeat'); });
    window.addEventListener('pagehide', () => { end(); window.clearInterval(timer); }, { once: true });
  }
}
