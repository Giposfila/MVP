import { useState } from 'react';
import { createClaim, pollClaim } from '../api/client';
import type { Claim, Screen } from '../types';

interface Props {
  onNavigate: (screen: Screen, claimId?: string) => void;
  trendingClaims: Claim[];
  onRefreshTrending: () => void;
}

export default function HomeScreen({ onNavigate, trendingClaims, onRefreshTrending }: Props) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (content.trim().length < 10) {
      alert('Введите текст для проверки (минимум 10 символов)');
      return;
    }

    setLoading(true);
    try {
      const claim = await createClaim(content);
      
      onNavigate('processing', claim.id);
      
      pollClaim(claim.id, (updatedClaim) => {
        if (updatedClaim.status === 'completed') {
          setLoading(false);
          onNavigate('report', claim.id);
          onRefreshTrending();
        } else if (updatedClaim.status === 'error') {
          setLoading(false);
          alert('Произошла ошибка при проверке');
          onNavigate('home');
        }
      });
    } catch {
      setLoading(false);
      alert('Ошибка при отправке запроса');
    }
  };

  const getVerdict = (score?: number) => {
    if (!score) return { text: 'Проверяется', class: 'bg-gray-400' };
    if (score < 30) return { text: 'ФЕЙК', class: 'bg-gray-800' };
    if (score < 60) return { text: 'МАНИПУЛЯЦИЯ', class: 'bg-gray-600' };
    if (score < 80) return { text: 'ЧАСТИЧНО', class: 'bg-gray-400' };
    return { text: 'ПРАВДА', class: 'bg-gray-200 text-black' };
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diff < 60) return `${diff} мин назад`;
    if (diff < 1440) return `${Math.floor(diff / 60)} ч назад`;
    return date.toLocaleDateString('ru-RU');
  };

  return (
    <div>
      <header className="wf-header">
        <div className="font-bold text-xl flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-800 rounded-sm"></div>
          [LOGO] FACTGLASS
        </div>
        <nav className="hidden md:flex gap-6 text-gray-600 font-bold">
          <button onClick={() => onNavigate('history')} className="hover:underline">Моя история</button>
          <a href="#" className="hover:underline">База знаний</a>
          <a href="#" className="hover:underline">API для медиа</a>
        </nav>
        <div className="w-10 h-10 rounded-full border-2 border-gray-400 bg-gray-200"></div>
      </header>

      <main className="p-8 max-w-3xl mx-auto mt-10">
        <h1 className="text-3xl font-bold text-center mb-8 uppercase tracking-wider">
          Проверьте любую новость за 10 секунд
        </h1>

        <div className="border-4 border-gray-800 p-2 bg-white mb-6 relative">
          <textarea
            className="w-full h-32 p-4 outline-none resize-none font-sans text-lg bg-transparent"
            placeholder="Вставьте текст новости, ссылку или загрузите скриншот..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="absolute bottom-4 left-4 flex gap-4">
            <button className="w-8 h-8 wf-box" title="Прикрепить файл">📎</button>
          </div>
          <div className="absolute bottom-4 right-4">
            <button
              className="wf-btn wf-btn-primary px-8 py-3 text-lg"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? 'Отправка...' : 'Анализировать ➔'}
            </button>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-xl font-bold border-b-2 border-gray-300 pb-2 mb-6">
            Сейчас обсуждают (Уже проверено)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingClaims.length === 0 ? (
              <>
                <div className="border-2 border-gray-300 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-gray-800 text-white px-2 py-1 text-xs font-bold">ФЕЙК</span>
                    <span className="text-gray-400 text-xs">Пример</span>
                  </div>
                  <p className="font-bold">Новые штрафы за прогулки в парках с 1 мая...</p>
                </div>
                <div className="border-2 border-gray-300 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-gray-200 text-black px-2 py-1 text-xs font-bold">ПРАВДА</span>
                    <span className="text-gray-400 text-xs">Пример</span>
                  </div>
                  <p className="font-bold">Изменение ключевой ставки ЦБ до 16%...</p>
                </div>
              </>
            ) : (
              trendingClaims.slice(0, 4).map((claim) => {
                const verdict = getVerdict(claim.score?.score_value);
                return (
                  <div
                    key={claim.id}
                    className="border-2 border-gray-300 p-4 cursor-pointer hover:bg-gray-50"
                    onClick={() => onNavigate('report', claim.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`${verdict.class} text-white px-2 py-1 text-xs font-bold`}>
                        {verdict.text}
                      </span>
                      <span className="text-gray-400 text-xs">{formatTime(claim.created_at)}</span>
                    </div>
                    <p className="font-bold">{claim.content_body.slice(0, 60)}...</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
