import { ChevronDown, LogIn, LogOut, UserRound } from "lucide-react";

import { useAuth } from "../../auth/useAuth";
import "./ContaUsuario.css";

/** Área da conta no cabeçalho: botão "Entrar" (visitante) ou nome + "Sair" (cadastrado). */
export default function ContaUsuario({ onEntrar }) {
  const { usuario, autenticado, carregando, sair } = useAuth();

  // Enquanto o token salvo é validado, não mostra nada para evitar "piscar" Entrar/Sair.
  if (carregando) return null;

  if (!autenticado) {
    return (
      <div className="conta-usuario">
        <button type="button" className="conta-botao" onClick={onEntrar}>
          <LogIn size={22} aria-hidden="true" />
          Entrar
        </button>
      </div>
    );
  }

  return (
    <details className="conta-usuario conta-menu" onKeyDown={(e) => {
      if (e.key === 'Escape') { e.currentTarget.open = false; e.currentTarget.querySelector('summary').focus(); }
    }}>
      <summary className="conta-nome">
        <UserRound size={22} aria-hidden="true" />
        <span>{usuario.nome}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <button type="button" className="conta-botao conta-sair" onClick={sair}>
        <LogOut size={20} aria-hidden="true" />Sair
      </button>
    </details>
  );
}
