# MARIA MOLECA — Catálogo Virtual

Catálogo virtual mobile-first para a loja de moda feminina **Maria Moleca** (`@mariamolecaoficial`), com sacola interativa, envio de pedido formatado para o WhatsApp e painel administrativo em tempo real com **Supabase** (Auth + Postgres RLS + Storage).

## Funcionalidades de Painel e Gestão

- **Acesso administrativo seguro** via link **Painel admin** no rodapé ou `#admin` na URL, autenticado com Supabase Auth + lista de administradores (`public.store_admins`) e políticas RLS no servidor.
- **Gestão de peças e estoque em tempo real**:
  - Cadastro, edição e exclusão de peças.
  - Galeria de **até 5 fotos por peça** (upload direto com compressão para o Supabase Storage ou via URL, com opção de promover foto a capa).
  - **Estoque individual por cor e tamanho** (`P`, `M`, `G`, `GG`) com ajuste rápido (`+` / `−`) no painel, aviso automático de últimas unidades/esgotado na vitrine e bloqueio de excesso de estoque na sacola.
- **Edição ao vivo da capa e configurações da loja**:
  - Upload e prévia em tempo real da imagem da capa (com botão rápido **Editar capa** visível no topo quando autenticado como admin).
  - Edição de título da capa, subtítulo/slogan e número de WhatsApp de pedidos.
  - Exportação de backup completo do catálogo em `.json`.

## Configurar Administrador no Supabase

Projeto Supabase: `maria-moleca-catalogo` (`mzewvcurkrrkonmrizhr`).

1. No painel do Supabase, acesse **Authentication → Users → Add user** e crie o usuário com o e-mail e a senha desejados (marcando **Auto Confirm User**).
2. Execute o SQL de `supabase/02_add_admin.sql` no **SQL Editor** do Supabase substituindo pelo e-mail criado.

## Desenvolvimento e Build

```bash
npm install
npm run dev
npm run build
```
