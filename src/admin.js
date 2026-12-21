import { supabase, supabaseConfigured } from './supabaseClient.js';

const adminEmail = 'jof_frota@hotmail.com';
const loginPanel = document.querySelector('#login-panel');
const dashboard = document.querySelector('#dashboard');
const loginStatus = document.querySelector('#login-status');
const dashboardStatus = document.querySelector('#dashboard-status');
const logoutButton = document.querySelector('#logout');

if (!supabaseConfigured) {
  loginStatus.textContent = 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.local para conectar o painel.';
} else {
  document.querySelector('#login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const email = document.querySelector('#admin-email').value.trim().toLowerCase();
    if (email !== adminEmail) { loginStatus.textContent = 'Este e-mail não tem acesso ao painel.'; return; }
    loginStatus.textContent = 'Enviando link…';
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${location.origin}/admin.html` } });
    loginStatus.textContent = error ? `Não foi possível enviar: ${error.message}` : 'Confira sua caixa de entrada e abra o link de acesso.';
  });

  logoutButton.addEventListener('click', async () => { await supabase.auth.signOut(); });
  document.querySelector('#refresh').addEventListener('click', loadDashboard);
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user?.email?.toLowerCase() === adminEmail) loadDashboard();
    else showLogin();
  });
  supabase.auth.getSession().then(({ data }) => {
    if (data.session?.user?.email?.toLowerCase() === adminEmail) loadDashboard();
    else showLogin();
  });
}

function showLogin() {
  loginPanel.hidden = false;
  dashboard.hidden = true;
  logoutButton.hidden = true;
}

function formatDuration(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  return value < 60 ? `${value}s` : `${Math.floor(value / 60)}min ${value % 60}s`;
}

async function loadDashboard() {
  loginPanel.hidden = true;
  dashboard.hidden = false;
  logoutButton.hidden = false;
  dashboardStatus.textContent = 'Carregando dados…';
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const [{ data: sessions, error }, { count: visitCount }, { count: clickCount }] = await Promise.all([
    supabase.from('portfolio_sessions').select('*').gte('started_at', since).order('started_at', { ascending: false }).limit(100),
    supabase.from('portfolio_sessions').select('id', { count: 'exact', head: true }).gte('started_at', since),
    supabase.from('portfolio_events').select('id', { count: 'exact', head: true }).gte('occurred_at', since).eq('event_type', 'click'),
  ]);
  if (error) { dashboardStatus.textContent = `Erro ao carregar: ${error.message}`; return; }
  const rows = sessions ?? [];
  const average = rows.length ? Math.round(rows.reduce((total, row) => total + row.duration_seconds, 0) / rows.length) : 0;
  document.querySelector('#visits-count').textContent = String(visitCount ?? rows.length);
  document.querySelector('#avg-time').textContent = formatDuration(average);
  document.querySelector('#clicks-count').textContent = String(clickCount ?? 0);
  const body = document.querySelector('#sessions-list');
  body.replaceChildren();
  if (!rows.length) {
    const tr = document.createElement('tr'); const td = document.createElement('td');
    td.colSpan = 5; td.textContent = 'Ainda não há visitas registradas.'; tr.append(td); body.append(tr);
  }
  rows.forEach(row => {
    const tr = document.createElement('tr');
    const date = new Date(row.started_at).toLocaleString('pt-BR');
    const location = [row.city, row.region, row.country].filter(Boolean).join(', ') || 'Indisponível';
    const values = [date, location, formatDuration(row.duration_seconds), String(row.click_count), new Date(row.last_seen_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })];
    values.forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.append(td); });
    body.append(tr);
  });
  dashboardStatus.textContent = '';
}
