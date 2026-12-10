"use client";

export interface RequisitosSenha {
  tamanho: boolean;
  maximo: boolean;
  maiuscula: boolean;
  numero: boolean;
  especial: boolean;
}

export function avaliarRequisitosSenha(senha: string): RequisitosSenha {
  return {
    tamanho: senha.length >= 6,
    maximo: senha.length <= 72,
    maiuscula: /[A-Z]/.test(senha),
    numero: /[0-9]/.test(senha),
    especial: /[^a-zA-Z0-9]/.test(senha),
  };
}

export function senhaEhValida(senha: string): boolean {
  const reqs = avaliarRequisitosSenha(senha);
  return (
    reqs.tamanho &&
    reqs.maximo &&
    reqs.maiuscula &&
    reqs.numero &&
    reqs.especial
  );
}

export function PasswordStrengthPanel({ senha }: { senha: string }) {
  const reqs = avaliarRequisitosSenha(senha);
  const pontos = [
    reqs.tamanho,
    reqs.maiuscula,
    reqs.numero,
    reqs.especial,
  ].filter(Boolean).length;

  const niveis = [
    { largura: "0%", texto: "Digite sua senha", cor: "transparent" },
    { largura: "25%", texto: "Muito fraca", cor: "#dc2626" },
    { largura: "50%", texto: "Fraca", cor: "#f97316" },
    { largura: "75%", texto: "Boa", cor: "#eab308" },
    { largura: "100%", texto: "Forte", cor: "#16a34a" },
  ];

  const nivel = senha.length === 0 ? niveis[0] : niveis[Math.max(1, pontos)];

  const itens = [
    { ok: reqs.tamanho, texto: "Mínimo de 6 caracteres" },
    { ok: reqs.maiuscula, texto: "Pelo menos 1 letra maiúscula" },
    { ok: reqs.numero, texto: "Pelo menos 1 número" },
    { ok: reqs.especial, texto: "Pelo menos 1 caractere especial (!@#$...)" },
  ];

  return (
    <div className="space-y-2.5 rounded-xl border border-line bg-page p-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-muted">Força da senha</span>
        <span
          className="font-semibold"
          style={{
            color: senha.length === 0 ? "var(--text-muted)" : nivel.cor,
          }}
        >
          {nivel.texto}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{
            width: nivel.largura,
            backgroundColor: nivel.cor,
          }}
        />
      </div>

      <ul className="grid grid-cols-1 gap-1 pt-0.5 text-xs sm:grid-cols-2">
        {itens.map((item) => (
          <li
            key={item.texto}
            className={`flex items-center gap-1.5 ${
              item.ok ? "font-medium text-[var(--success)]" : "text-ink-muted"
            }`}
          >
            <span aria-hidden="true">{item.ok ? "✓" : "○"}</span>
            <span>{item.texto}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
