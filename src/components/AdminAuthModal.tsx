import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { AdminUser } from '../types/catalog';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AdminUser) => void;
}

export function AdminAuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setPassword('');
    setError(
      supabase ? '' : 'Sem conexão com o servidor Supabase no momento.'
    );
    setIsSubmitting(false);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.requestAnimationFrame(() => {
      emailInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(timer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setError('Conexão com Supabase indisponível neste momento.');
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Preencha e-mail e chave de acesso.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (signInError || !data?.user) {
        setError('E-mail ou chave incorretos.');
        return;
      }

      const { data: adminRow, error: adminError } = await supabase
        .from('store_admins')
        .select('user_id, email')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminError || !adminRow) {
        await supabase.auth.signOut();
        setError('Esta conta não tem permissão administrativa.');
        return;
      }

      onAuthenticated({
        id: data.user.id,
        email: adminRow.email || data.user.email || cleanEmail,
      });
    } catch {
      setError('Erro de conexão ao autenticar. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#141414]/65 backdrop-blur-[2px] animate-fade-in"
      />

      <div className="relative z-10 w-full max-w-[390px] rounded-[10px] bg-[#FAF9F7] border border-[#E6E0D6] shadow-2xl overflow-hidden animate-sheet-up">
        {/* Header */}
        <div className="bg-[#141414] text-[#FAF9F7] px-5 py-4 flex items-center justify-between border-b border-[#C6A15B]/25">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#C6A15B]/15 text-[#C6A15B] inline-flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" strokeWidth={1.8} />
            </span>
            <div>
              <span className="block text-[9.5px] uppercase tracking-[0.26em] text-[#C6A15B] font-medium">
                MARIA MOLECA · GESTÃO
              </span>
              <h2
                id="admin-auth-title"
                style={{ fontFamily: 'var(--font-serif)' }}
                className="text-[19px] font-medium leading-tight text-[#FAF9F7]"
              >
                Painel administrativo
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar acesso administrativo"
            className="w-9 h-9 rounded-full text-[#D5CDC2] hover:text-[#FAF9F7] hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          <div>
            <label
              htmlFor="admin-email-input"
              className="block text-[11.5px] uppercase tracking-[0.12em] text-[#5C574F] font-semibold mb-1.5"
            >
              E-mail administrativo
            </label>
            <input
              ref={emailInputRef}
              id="admin-email-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="contato@mariamoleca.com.br"
              autoComplete="username"
              required
              className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:ring-2 focus:ring-[#C6A15B]/20 focus:outline-none px-3.5 py-2.5 text-[14px] text-[#141414] placeholder:text-[#A39B90] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-[11.5px] uppercase tracking-[0.12em] text-[#5C574F] font-semibold mb-1.5"
            >
              Chave de acesso
            </label>
            <input
              id="admin-passcode-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Digite sua chave"
              autoComplete="current-password"
              required
              className="w-full rounded-[6px] bg-white border border-[#E6E0D6] focus:border-[#141414] focus:ring-2 focus:ring-[#C6A15B]/20 focus:outline-none px-3.5 py-2.5 text-[14px] text-[#141414] placeholder:text-[#A39B90] transition-colors"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="text-[12.5px] text-[#A84A32] font-medium"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!supabase || isSubmitting}
            className="w-full py-3 px-4 rounded-[6px] bg-[#141414] hover:bg-[#262626] active:scale-[0.99] disabled:bg-[#8C857B] disabled:cursor-not-allowed text-[#FAF9F7] text-[13px] font-medium uppercase tracking-[0.08em] transition-all cursor-pointer"
          >
            {isSubmitting ? 'Verificando...' : 'Entrar no painel'}
          </button>
        </form>
      </div>
    </div>
  );
}
