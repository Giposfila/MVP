import { useEffect, useState } from 'react';
import { exportClaim } from '../api/client';
import type { ExportResponse, Screen } from '../types';

interface Props {
  claimId: string;
  onClose: () => void;
}

export default function ExportModal({ claimId, onClose }: Props) {
  const [data, setData] = useState<ExportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'social' | 'work'>('social');

  useEffect(() => {
    exportClaim(claimId).then((result) => {
      setData(result);
      setLoading(false);
    });
  }, [claimId]);

  const getVerdictClass = () => {
    if (!data) return 'bg-gray-800';
    const score = data.card_preview.score;
    if (score < 30) return 'bg-gray-800';
    if (score < 60) return 'bg-gray-600';
    if (score < 80) return 'bg-gray-400';
    return 'bg-gray-200 text-black';
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center" style={{ zIndex: 50 }}>
      <div className="bg-white border-4 border-gray-800 w-full max-w-2xl flex flex-col">
        <div className="flex justify-between items-center p-4 border-b-2 border-gray-800">
          <h2 className="text-xl font-bold uppercase">Экспорт результата</h2>
          <button className="text-3xl font-bold leading-none hover:text-gray-500" onClick={onClose}>×</button>
        </div>

        <div className="flex border-b-2 border-gray-300 bg-gray-100">
          <button
            className={`flex-1 py-3 font-bold ${activeTab === 'social' ? 'bg-white border-t-4 border-gray-800' : 'text-gray-500 hover:bg-gray-200'}`}
            onClick={() => setActiveTab('social')}
          >
            Для соцсетей (Картинка)
          </button>
          <button
            className={`flex-1 py-3 font-bold ${activeTab === 'work' ? 'bg-white border-t-4 border-gray-800' : 'text-gray-500 hover:bg-gray-200'}`}
            onClick={() => setActiveTab('work')}
          >
            Для работы (PDF/Текст)
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          {loading ? (
            <div className="w-16 h-16 border-8 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-6"></div>
          ) : (
            <>
              <div className={`w-80 h-80 border-2 border-gray-800 bg-gray-50 flex flex-col p-6 text-center mb-6 shadow-lg shadow-gray-300`}>
                <div className="text-xs uppercase font-bold text-gray-400 mb-4">[LOGO] Проверено ИИ</div>
                <h3 className="font-bold text-lg mb-2 line-clamp-3">
                  {data?.card_preview.summary || 'Проверенная новость'}
                </h3>
                <div className={`text-5xl font-black my-4 ${getVerdictClass()}`}>
                  {data?.card_preview.verdict}
                </div>
                <p className="text-sm mt-auto border-t-2 border-gray-300 pt-2">
                  Найдено {data?.card_preview.contradictions} манипуляций. Достоверность: {data?.card_preview.score}/100
                </p>
              </div>

              <div className="w-full">
                <p className="text-center font-bold text-sm text-gray-500 uppercase mb-4">Поделиться в:</p>
                <div className="flex justify-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full border-2 border-gray-800 wf-box text-xl cursor-pointer">TG</div>
                  <div className="w-12 h-12 rounded-full border-2 border-gray-800 wf-box text-xl cursor-pointer">WA</div>
                  <div className="w-12 h-12 rounded-full border-2 border-gray-800 wf-box text-xl cursor-pointer">VK</div>
                </div>

                <div className="flex gap-4">
                  <button className="wf-btn flex-1 bg-white border-2 border-gray-400 text-sm">Скопировать ссылку</button>
                  <button className="wf-btn flex-1 wf-btn-primary text-sm">Скачать картинку ↓</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
