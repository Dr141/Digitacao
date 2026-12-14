import React, { useState } from 'react';
import { Award, CheckCircle2, Keyboard, Printer, Sparkles, Star, UserPlus, X } from 'lucide-react';
import type { EvolutionSummary } from '../../types/typing';

interface CertificateModalProps {
  isOpen: boolean;
  summary: EvolutionSummary;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  summary,
  onClose,
  onOpenAuth,
}) => {
  const [customName, setCustomName] = useState(
    summary.isGuest || summary.studentName === 'Visitante' ? '' : summary.studentName
  );

  if (!isOpen) return null;

  const displayName =
    customName.trim().length > 0
      ? customName.trim()
      : summary.studentName !== 'Visitante'
        ? summary.studentName
        : 'Aluno(a) Iniciante Digital';

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(summary.issuedAtUtc || Date.now()));

  const isFullCourse = summary.certificateUnlocked;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 dark:bg-black/80 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full p-4 sm:p-6 relative">
        {/* Modal toolbar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Nome exibido no certificado
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Digite seu nome completo para impressão..."
                className="mt-0.5 w-64 sm:w-72 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {summary.isGuest && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/70 hover:bg-amber-100 dark:hover:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 text-xs font-bold transition cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Criar conta p/ salvar
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir / Salvar em PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar certificado"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Frame (always classic ivory/paper contrast for print fidelity) */}
        <div
          id="printable-certificate-area"
          data-testid="printable-certificate"
          className="rounded-2xl border-[6px] border-double border-amber-400 bg-gradient-to-br from-amber-50/60 via-white to-indigo-50/60 text-slate-900 p-6 sm:p-10 text-center relative overflow-hidden"
        >
          {/* Decorative Corner Accents */}
          <div className="w-16 h-16 border-t-4 border-l-4 border-indigo-600/30 absolute top-3 left-3 rounded-tl-lg" />
          <div className="w-16 h-16 border-t-4 border-r-4 border-indigo-600/30 absolute top-3 right-3 rounded-tr-lg" />
          <div className="w-16 h-16 border-b-4 border-l-4 border-indigo-600/30 absolute bottom-3 left-3 rounded-bl-lg" />
          <div className="w-16 h-16 border-b-4 border-r-4 border-indigo-600/30 absolute bottom-3 right-3 rounded-br-lg" />

          {/* Header Crest */}
          <div className="flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold uppercase tracking-widest">
              <Keyboard className="w-3.5 h-3.5" />
              Dedos no Teclado · Escola de Inclusão Digital
            </div>

            <div className="mt-4 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 border border-amber-300 shadow-2xs">
              <Award className="w-8 h-8" />
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
              {isFullCourse
                ? 'Certificado de Conclusão em Digitação ABNT2'
                : 'Certificado de Evolução em Digitação ABNT2'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isFullCourse
                ? 'Certificamos com orgulho a conclusão integral da trilha pedagógica de digitação para informática'
                : 'Certificamos o progresso e dedicação na trilha prática de digitação e autonomia no computador'}
            </p>
          </div>

          {/* Student Name */}
          <div className="my-6">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold block">
              Concedido a
            </span>
            <div
              data-testid="certificate-student-name"
              className="mt-1 text-2xl sm:text-4xl font-extrabold text-indigo-950 border-b-2 border-amber-300 inline-block px-8 pb-2"
            >
              {displayName}
            </div>
          </div>

          {/* Pedagogical Description */}
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-700 leading-relaxed">
            Demonstrando postura correta das mãos na fileira guia (<strong>ASDF JKLÇ</strong>), domínio progressivo
            do teclado brasileiro <strong>ABNT2</strong>, uso de teclas essenciais da informática (
            <strong>Espaço, Backspace, Enter e @</strong>), acentuação da língua portuguesa e leitura/digitação de
            textos educativos.
          </p>

          {/* Metrics Ribbon */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="rounded-xl bg-white/95 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 font-semibold">Níveis Concluídos</div>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {summary.completedLevelsCount} / {summary.totalLevelsCount}
              </div>
            </div>
            <div className="rounded-xl bg-white/95 border border-amber-200 p-3">
              <div className="text-[11px] text-amber-800 font-semibold flex items-center justify-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                Estrelas Ganhas
              </div>
              <div className="text-lg font-extrabold text-amber-700 mt-0.5">
                {summary.totalStars} / {summary.maxPossibleStars}
              </div>
            </div>
            <div className="rounded-xl bg-white/95 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 font-semibold">Precisão Média</div>
              <div className="text-lg font-extrabold text-emerald-700 mt-0.5">{summary.averageAccuracy}%</div>
            </div>
            <div className="rounded-xl bg-white/95 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 font-semibold">Melhor Velocidade</div>
              <div className="text-lg font-extrabold text-indigo-700 mt-0.5">{summary.bestWpm} PPM</div>
            </div>
          </div>

          {/* Footer Signatures & Verification Code */}
          <div className="mt-8 pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 max-w-2xl mx-auto">
            <div className="text-left">
              <div className="font-bold text-slate-700">Emitido em {formattedDate}</div>
              <div>Plataforma Dedos no Teclado · Ensino Inclusivo</div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 font-mono-typing text-[11px] text-slate-700">
              {isFullCourse ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              )}
              Código: <strong>{summary.certificateCode}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
