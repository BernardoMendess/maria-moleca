-- ============================================================================
-- Como autorizar (ou trocar) o e-mail administrador do painel MARIA MOLECA
-- ============================================================================
-- Passo 1: No painel do Supabase (Authentication > Users > Add user),
--          crie o usuário com o e-mail e a chave desejada marcando "Auto Confirm User".
--
-- Passo 2: Execute este SQL no SQL Editor do Supabase substituindo o e-mail:

insert into public.store_admins (user_id, email)
select id, email
from auth.users
where email = 'contato@mariamoleca.com.br'
on conflict (user_id) do nothing;

-- (Opcional) Para remover o acesso administrativo de um e-mail antigo:
-- delete from public.store_admins where email = 'antigo@exemplo.com';
