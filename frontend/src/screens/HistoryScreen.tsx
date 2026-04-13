import { useEffect, useState } from 'react';
import { listClaims } from '../api/client';
import type { ClaimListResponse, Screen } from '../types';

interface Props {
  onNavigate: (screen: Screen, claimId?: string) => void;
}

export default function HistoryScreen({ onNavigate }: Props) {
  const [data, setData] = useState<ClaimListResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listClaims(page, 10).then((result) => {
      setData(result);
      setLoading(false);
    });
  }, [page]);

  const getVerdict = (score?: number) => {
    if (!score) return { text: '?', class: 'bg-gray-400', color: 'text-white' };
    if (score < 30) return { text: 'ФЕЙК', class: 'bg-gray-800', color: 'text-white' };
    if (score < 60) return { text: 'МАНИП.', class: 'bg-gray-600', color: 'text-white' };
    if (score < 80) return { text: 'ЧАСТ.', class: 'bg-gray-400', color: 'text-white' };
    return { text: 'ПРАВДА', class: 'bg-gray-200', color: 'text-black' };
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return `Сегодня, ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return `Вчера, ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div>
      <header className="wf-header">
        <div className="font-bold text-xl flex items-center gap-2">
          <button className="text-gray-500 mr-4" onClick={() => onNavigate('home')}>← На главную</button>
          Моя история проверок
        </div>
      </header>

      <main className="p-8 max-w-5xl mx-auto">
        <div className="flex gap-4 mb-8">
          <input
            type="text"
            placeholder="Искать по прошлым запросам..."
            className="flex-1 p-3 border-2 border-gray-300 outline-none"
          />
          <select className="p-3 border-2 border-gray-300 bg-white cursor-pointer">
            <option>Все даты</option>
            <option>За неделю</option>
            <option>За месяц</option>
          </select>
          <select className="p-3 border-2 border-gray-300 bg-white cursor-pointer">
            <option>Все вердикты</option>
            <option>Только Фейки</option>
            <option>Только Правда</option>
          </select>
        </div>

        <div className="border-2 border-gray-300 bg-white">
          <div className="grid grid-cols-12 p-4 font-bold bg-gray-100 border-b-2 border-gray-300">
            <div className="col-span-2">Дата</div>
            <div className="col-span-6">Фрагмент текста</div>
            <div className="col-span-3">Индекс (Вердикт)</div>
            <div className="col-span-1 text-center">Действия</div>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mx-auto"></div>
            </div>
          ) : data?.items.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Нет проверенных новостей</div>
          ) : (
            data?.items.map((claim) => {
              const verdict = getVerdict(claim.score_value);
              return (
                <div
                  key={claim.id}
                  className="grid grid-cols-12 p-4 border-b border-gray-200 hover:bg-gray-50 cursor-pointer items-center"
                  onClick={() => onNavigate('report', claim.id)}
                >
                  <div className="col-span-2 text-sm text-gray-500">{formatDate(claim.created_at)}</div>
                  <div className="col-span-6 font-bold truncate pr-4">{claim.content_body}</div>
                  <div className="col-span-3 flex items-center gap-2">
                    <span className={`w-8 h-8 rounded ${verdict.class} ${verdict.color} flex items-center justify-center font-bold text-xs`}>
                      {claim.score_value ?? '?'}
                    </span>
                    <span className="text-sm font-bold uppercase">{verdict.text}</span>
                  </div>
                  <div className="col-span-1 text-center text-xl">↗</div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-center gap-2 mt-8">
          <button
            className="wf-btn px-3 py-1 bg-white text-gray-400 border-gray-300"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Пред.
          </button>
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              className={`wf-btn px-3 py-1 ${p === page ? 'bg-gray-800 text-white' : 'bg-white'}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <button
            className="wf-btn px-3 py-1 bg-white"
            onClick={() => setPage((p) => p + 1)}
          >
            След.
          </button>
        </div>
      </main>
    </div>
  );
}
