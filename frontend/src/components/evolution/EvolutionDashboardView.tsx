import React, { useMemo } from 'react';
import {
  Award,
  Clock,
  Flame,
  Gauge,
  History,
  Printer,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { ABNT2_ROWS } from '../../data/abnt2Layout';
import type {
  EvolutionDashboardData,
  EvolutionTrendPoint,
  KeyMasteryStatus,
} from '../../types/typing';

interface EvolutionDashboardViewProps {
  data: EvolutionDashboardData;
  isLoading: boolean;
  onOpenCertificate: () => void;
  onStartWeakKeysDrill: () => void;
  onJumpToRoadmap: () => void;
  onOpenAuth: () => void;
}

function formatPracticeTime(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins}m`;
}

function formatModeBadge(mode: string): { label: string; className: string } {
  switch (mode) {
    case 'pressure-free':
      return {
        label: 'Sem Pressão',
        className:
          'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
      };
    case 'weak-keys-drill':
      return {
        label: 'Treino 30s',
        className:
          'bg-violet-50 dark:bg-violet-950/70 text-violet-800 dark:text-violet-200 border-violet-200 dark:border-violet-800',
      };
    default:
      return {
        label: 'Valendo Estrelas',
        className:
          'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800',
      };
  }
}

const MiniTrendSvgChart: React.FC<{
  title: string;
  subtitle: string;
  unit: string;
  points: EvolutionTrendPoint[];
  valueAccessor: (pt: EvolutionTrendPoint) => number;
  strokeHex: string;
  fillHex: string;
  fixedMax?: number;
}> = ({ title, subtitle, unit, points, valueAccessor, strokeHex, fillHex, fixedMax }) => {
  const width = 460;
  const height = 165;
  const padX = 34;
  const padTop = 24;
  const padBottom = 28;

  const values = points.map(valueAccessor);
  const maxVal = fixedMax ?? Math.max(25, ...values, 10);
  const minVal = fixedMax === 100 ? Math.max(0, Math.min(60, ...values) - 5) : 0;
  const span = Math.max(1, maxVal - minVal);

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const val = valueAccessor(pt);
    const ratio = Math.min(1, Math.max(0, (val - minVal) / span));
    const y = padTop + (1 - ratio) * (height - padTop - padBottom);
    return { x, y, val, label: pt.label };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints =
    coords.length > 1
      ? `${coords[0].x},${height - padBottom} ${polylinePoints} ${coords[coords.length - 1].x},${height - padBottom}`
      : '';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 transition-colors">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        {coords.length > 0 && (
          <span
            className="px-2.5 py-1 rounded-full text-xs font-extrabold text-white"
            style={{ backgroundColor: strokeHex }}
          >
            Último: {coords[coords.length - 1].val}
            {unit}
          </span>
        )}
      </div>

      {coords.length === 0 ? (
        <div className="h-36 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          Conclua sua primeira lição para visualizar o gráfico de evolução!
        </div>
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
          {[0, 0.5, 1].map((step) => {
            const y = padTop + step * (height - padTop - padBottom);
            const labelVal = Math.round(maxVal - step * span);
            return (
              <g key={step}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
                <text x={4} y={y + 3} fontSize="10" className="fill-slate-400 dark:fill-slate-500" fontWeight="600">
                  {labelVal}
                </text>
              </g>
            );
          })}

          {areaPoints && <polygon points={areaPoints} fill={fillHex} opacity={0.2} />}

          {coords.length > 1 && (
            <polyline
              fill="none"
              stroke={strokeHex}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {coords.map((c, idx) => (
            <g key={idx}>
              <circle
                cx={c.x}
                cy={c.y}
                r={5}
                className="fill-white dark:fill-slate-900"
                stroke={strokeHex}
                strokeWidth={2.75}
              />
              <text
                x={c.x}
                y={c.y - 9}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                className="fill-slate-700 dark:fill-slate-200"
              >
                {c.val}
                {unit}
              </text>
              <text
                x={c.x}
                y={height - 8}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {c.label}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
};

export const EvolutionDashboardView: React.FC<EvolutionDashboardViewProps> = ({
  data,
  isLoading,
  onOpenCertificate,
  onStartWeakKeysDrill,
  onJumpToRoadmap,
  onOpenAuth,
}) => {
  const { summary, trendPoints, keyHeatmap, recentAttempts } = data;

  const heatmapLookup = useMemo(() => {
    const map = new Map<string, { status: KeyMasteryStatus; errors: number; score: number }>();
    for (const item of keyHeatmap) {
      map.set(item.keyId.toLowerCase(), {
        status: item.status,
        errors: item.errors,
        score: item.difficultyScore,
      });
    }
    return map;
  }, [keyHeatmap]);

  const completionPct = Math.round(
    (summary.completedLevelsCount / Math.max(1, summary.totalLevelsCount)) * 100
  );

  const masteredKeysCount = keyHeatmap.filter((k) => k.status === 'mastered').length;
  const attentionKeysCount = keyHeatmap.filter((k) => k.status !== 'mastered').length;

  return (
    <div className="space-y-6" data-testid="evolution-dashboard">
      {/* Top Certificate & Course Completion Banner */}
      <div
        className={`rounded-3xl border p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs transition-colors ${
          summary.certificateUnlocked
            ? 'bg-gradient-to-r from-amber-50 via-white to-indigo-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-indigo-950/40 border-amber-300 dark:border-amber-700'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <TrendingUp className="w-3.5 h-3.5" />
              Painel Minha Evolução
            </span>
            {summary.certificateUnlocked ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Certificado Oficial Liberado!
              </span>
            ) : (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Progresso da trilha: {summary.completedLevelsCount} de {summary.totalLevelsCount} níveis concluídos (
                {completionPct}%)
              </span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {summary.isGuest
              ? 'Sua Jornada na Digitação (Modo Visitante)'
              : `Evolução de ${summary.studentName}`}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {summary.certificateUnlocked
              ? 'Parabéns! Você concluiu todos os 9 níveis da trilha ABNT2 e já pode emitir seu Certificado Oficial de Conclusão em formato A4 / PDF.'
              : `Complete os ${
                  summary.totalLevelsCount - summary.completedLevelsCount
                } níveis restantes valendo estrelas para desbloquear o Certificado Oficial de Conclusão — ou imprima agora mesmo seu Certificado Parcial de Evolução.`}
          </p>

          <div className="w-full max-w-md h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(4, completionPct)}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {summary.isGuest && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/70 hover:bg-amber-100 dark:hover:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Salvar no Banco (Criar Conta)
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCertificate}
            data-testid="open-certificate-btn"
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold shadow-xs transition cursor-pointer ${
              summary.certificateUnlocked
                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            <Printer className="w-4 h-4" />
            {summary.certificateUnlocked
              ? 'Emitir Certificado Oficial (PDF)'
              : 'Visualizar / Imprimir Certificado'}
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Estrelas Conquistadas</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {summary.totalStars}{' '}
            <span className="text-base font-semibold text-slate-400 dark:text-slate-500">
              / {summary.maxPossibleStars}
            </span>
          </div>
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-400 font-semibold">
            {summary.excellentLevelsCount} nível(is) com nota máxima 5 ⭐ (Excelente!)
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Velocidade (PPM)</span>
            <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {summary.bestWpm}{' '}
            <span className="text-base font-semibold text-slate-400 dark:text-slate-500">PPM (recorde)</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Média geral: <strong>{summary.averageWpm} palavras/min</strong>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Precisão Média</span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {summary.averageAccuracy}%
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {masteredKeysCount} teclas firmes · {attentionKeysCount} para reforçar
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs transition-colors">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Prática Acumulada</span>
            <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {formatPracticeTime(summary.totalPracticeSeconds)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Em <strong>{summary.totalAttempts}</strong> lição(ões) concluída(s)
          </p>
        </div>
      </div>

      {/* Dual SVG Evolution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <MiniTrendSvgChart
          title="Evolução da Velocidade (Palavras por Minuto)"
          subtitle="Ritmo alcançado nas últimas aulas registradas"
          unit=""
          points={trendPoints}
          valueAccessor={(p) => p.wpm}
          strokeHex="#6366f1"
          fillHex="#6366f1"
        />
        <MiniTrendSvgChart
          title="Evolução da Precisão (%)"
          subtitle="Porcentagem de toques certos sem errar teclas"
          unit="%"
          points={trendPoints}
          valueAccessor={(p) => Math.round(p.accuracy)}
          strokeHex="#10b981"
          fillHex="#10b981"
          fixedMax={100}
        />
      </div>

      {/* ABNT2 Keyboard Mastery Heatmap */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Mapa de Calor do Seu Teclado ABNT2
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Veja quais teclas seus dedos já dominam com firmeza e quais merecem um treino rápido de 30 segundos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-400 border border-emerald-600 inline-block" />
                Dominada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-300 border border-amber-500 inline-block" />
                Atenção
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-400 border border-rose-600 inline-block" />
                Reforçar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 inline-block" />
                Não praticada
              </span>
            </div>

            <button
              type="button"
              onClick={onStartWeakKeysDrill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              Treinar Teclas (30s)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[640px] flex flex-col gap-1.5 bg-slate-100 dark:bg-slate-950/90 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            {ABNT2_ROWS.map((row, rowIdx) => (
              <div key={rowIdx} className="flex items-center justify-center gap-1.5">
                {row.map((key) => {
                  const entry = heatmapLookup.get(key.id.toLowerCase());
                  const widthStyle = key.widthRem ? `${key.widthRem}rem` : '2.85rem';

                  let heatClasses =
                    'bg-white dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500';
                  let tooltip = 'Ainda não praticada nos níveis concluídos';

                  if (entry?.status === 'mastered') {
                    heatClasses =
                      'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-400 dark:border-emerald-600 text-emerald-950 dark:text-emerald-200 font-bold';
                    tooltip = 'Tecla dominada com ótima precisão!';
                  } else if (entry?.status === 'attention') {
                    heatClasses =
                      'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-500 text-amber-950 dark:text-amber-200 font-bold';
                    tooltip = `Atenção leve (escore de hesitação/erro: ${entry.score})`;
                  } else if (entry?.status === 'needs-practice') {
                    heatClasses = 'bg-rose-500 border-rose-700 dark:border-rose-400 text-white font-bold';
                    tooltip = `Recomendado reforçar (${entry.errors} erro(s) recentes)`;
                  }

                  return (
                    <div
                      key={key.id}
                      title={tooltip}
                      style={{ width: widthStyle }}
                      className={`relative h-10 rounded-lg border-b-2 border flex flex-col items-center justify-center px-1 text-xs transition ${heatClasses}`}
                    >
                      <span>{key.label}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PostgreSQL / Redis Attempt History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                Histórico de Aulas Concluídas
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isLoading
                  ? 'Atualizando registros do servidor...'
                  : summary.isGuest
                    ? 'Registros temporários na sessão Redis (crie sua conta para salvar no PostgreSQL)'
                    : 'Registros salvos permanentemente na sua conta no PostgreSQL'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onJumpToRoadmap}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Escolher Próximo Nível
          </button>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhuma tentativa concluída ainda. Vá até a <strong>Sala de Aula</strong> e complete o Nível 1 para
            inaugurar seu histórico!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">Lição / Historinha</th>
                  <th className="py-2.5 px-3">Modo</th>
                  <th className="py-2.5 px-3">Resultado</th>
                  <th className="py-2.5 px-3">Precisão</th>
                  <th className="py-2.5 px-3">Velocidade</th>
                  <th className="py-2.5 pl-3 text-right">Tempo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
                {recentAttempts.map((att) => {
                  const badge = formatModeBadge(att.mode);
                  return (
                    <tr key={att.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 pr-3 font-bold text-slate-900 dark:text-slate-100">{att.title}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {att.starsEarned > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= att.starsEarned
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-200 fill-slate-100 dark:text-slate-700 dark:fill-slate-800'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{att.rating}</span>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            {att.rating}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {att.accuracy}%{' '}
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
                          ({att.errorCount === 0 ? '0 erros' : `${att.errorCount} erro(s)`})
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-indigo-700 dark:text-indigo-400">{att.wpm} PPM</td>
                      <td className="py-3 pl-3 text-right text-slate-600 dark:text-slate-400 font-medium">
                        {att.elapsedSeconds}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
