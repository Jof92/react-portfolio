# Métricas e painel admin

O rastreamento inicia automaticamente. Um ícone de informação abre detalhes e link para privacidade/recusa. Registra sessões, duração aproximada, cliques e cidade/região/país estimados pelo IP. Não solicita GPS nem salva o IP. Uma sessão encerrada pode gerar um e-mail por visita.

1. Crie um projeto Supabase e copie a Project URL e a chave publicável/anon para `.env.local`, seguindo `.env.example`.
2. Execute `supabase/migrations/202612210001_portfolio_analytics.sql` no SQL Editor do Supabase.
3. Em Authentication, crie/convide `jof_frota@hotmail.com`. Configure a URL pública do site como Site URL e permita `/admin.html` nas Redirect URLs.
4. Instale e autentique a Supabase CLI, associe o projeto e publique: `supabase functions deploy track-visit --no-verify-jwt`.
5. Configure Resend, verifique um domínio remetente e adicione os secrets `RESEND_API_KEY` e `REPORT_FROM` à Edge Function. O destinatário já está configurado como `jof_frota@hotmail.com`.
6. Publique novamente. O painel fica em `/admin.html` e autentica por link enviado ao e-mail admin.

O IP é consultado pelo serviço ipwho.is para estimar a região; a precisão depende da rede do visitante. A chave de serviço Supabase deve ficar nos secrets das Edge Functions, nunca no frontend.
