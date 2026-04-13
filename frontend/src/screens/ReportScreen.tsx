import { useEffect, useState } from 'react';
import { getClaim } from '../api/client';
import type { Claim, Screen } from '../types';

interface Props {
  claimId: string;
  onNavigate: (screen: Screen, claimId?: string) => void;
}

export default function ReportScreen({ claimId, onNavigate }: Props) {
  const [claim, setClaim] = useState<Claim | null>(null);

  useEffect(() => {
    getClaim(claimId).then(setClaim);
  }, [claimId]);

  if (!claim) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="w-16 h-16 border-8 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  const score = claim.score?.score_value ?? 0;
  const getVerdict = () => {
    if (score < 30) return { text: 'Фейк / Манипуляция', class: 'bg-gray-800 text-white' };
    if (score < 60) return { text: 'Манипуляция', class: 'bg-gray-600 text-white' };
    if (score < 80) return { text: 'Частично недостоверно', class: 'bg-gray-400 text-white' };
    return { text: 'Правда', class: 'bg-gray-200 text-black' };
  };

  const verdict = getVerdict();

  return (
    <div>
      <header className="wf-header">
        <button className="text-gray-500 hover:text-black font-bold" onClick={() => onNavigate('home')}>
          ← К поиску
        </button>
        <div className="w-10 h-10 rounded-full border-2 border-gray-400 bg-gray-200"></div>
      </header>

      <main className="p-8 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="border-2 border-gray-800 p-6 text-center bg-gray-50">
            <h3 className="text-sm text-gray-500 uppercase font-bold mb-4">Индекс Аргументации</h3>
            <div className="text-6xl font-black text-gray-900 mb-2">
              {score}<span className="text-2xl text-gray-400">/100</span>
            </div>
            <div className={`text-lg font-bold border-t-2 border-gray-300 mt-4 pt-4 uppercase ${verdict.class}`}>
              {verdict.text}
            </div>
          </div>

          <div className="border-2 border-gray-300 p-4">
            <p className="mb-4">
              <strong>Вывод:</strong> {claim.report?.summary_text || 'Анализ в процессе...'}
            </p>
            <button
              className="wf-btn wf-btn-primary w-full flex justify-center items-center gap-2"
              onClick={() => onNavigate('export', claimId)}
            >
              <span>📤</span> Поделиться резюме
            </button>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          <div>
            <h2 className="text-xl font-bold mb-4 border-b-2 border-gray-800 pb-2">Найденные первоисточники</h2>
            <ul className="space-y-3">
              {claim.sources.length > 0 ? claim.sources.map((source) => (
                <li key={source.id} className="p-3 border border-gray-300 flex justify-between items-center bg-white">
                  <div>
                    <span className="text-xs font-bold bg-gray-200 px-2 py-1 mr-2">
                      {source.source_type}
                    </span>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
                      {source.url.split('/').pop()}
                    </a>
                  </div>
                  <span className="text-gray-400">↗</span>
                </li>
              )) : (
                <li className="p-3 border border-gray-300 bg-gray-50 text-gray-500">Первоисточники загружаются...</li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 border-b-2 border-gray-800 pb-2">Выявленные противоречия</h2>

            {claim.report?.contradictions.map((c) => (
              <div key={c.id} className="border border-gray-300 mb-2">
                <div className="p-4 font-bold bg-gray-100 flex justify-between cursor-pointer">
                  <span>{c.title}</span>
                  <span>▼</span>
                </div>
                <div className="p-4 bg-white border-t border-gray-300">
                  {c.description}
                </div>
              </div>
            ))}

            <div className="flex gap-4 mt-6">
              <button className="wf-btn border-gray-800 border-2" onClick={() => onNavigate('diff', claimId)}>
                Детальное сравнение (Diff) ➔
              </button>
              <button className="wf-btn bg-white text-gray-600 border-gray-300">Скачать PDF-отчет</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
