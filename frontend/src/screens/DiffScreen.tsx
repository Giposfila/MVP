import { useEffect, useState } from 'react';
import { getClaim } from '../api/client';
import type { Claim, Screen } from '../types';

interface Props {
  claimId: string;
  onNavigate: (screen: Screen) => void;
}

export default function DiffScreen({ claimId, onNavigate }: Props) {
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

  const content = claim.content_body;
  const originalText = "В официальном документе указано иное значение. Оригинальный текст из источника подтверждает искажение фактов.";
  const fakeText = content.slice(0, 150) + "...";

  return (
    <div>
      <header className="wf-header">
        <button className="text-gray-500 hover:text-black font-bold" onClick={() => onNavigate('report')}>
          ← Вернуться к отчету
        </button>
        <div className="flex gap-2">
          <button className="wf-btn bg-gray-800 text-white">Текстовое сравнение</button>
          <button className="wf-btn bg-white text-gray-500">Граф связей</button>
        </div>
      </header>

      <main className="p-6 flex flex-col md:flex-row gap-6 h-[85vh]">
        <div className="flex-1 flex flex-col">
          <h3 className="font-bold bg-gray-200 p-2 text-center uppercase border border-gray-300 border-b-0">
            Проверяемый текст (Вброс)
          </h3>
          <div className="border border-gray-300 p-4 bg-white flex-1 overflow-y-auto leading-relaxed text-lg">
            {fakeText.split(' ').map((word, i) => (
              <span key={i} className="bg-gray-200 px-1 border-b-2 border-gray-400 mr-1">
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <h3 className="font-bold bg-gray-200 p-2 text-center uppercase border border-gray-300 border-b-0">
            Оригинал (Официальный источник)
          </h3>
          <div className="border border-gray-300 p-4 bg-gray-50 flex-1 overflow-y-auto leading-relaxed text-lg text-gray-600">
            {originalText.split(' ').map((word, i) => (
              <span key={i} className="bg-white px-1 font-bold text-black border border-gray-400 mr-1">
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="w-full md:w-80 border-2 border-gray-800 bg-white p-6 flex flex-col">
          <h4 className="font-bold uppercase border-b-2 border-gray-800 pb-2 mb-4">Детали искажения</h4>
          <p className="text-sm text-gray-500 mb-2">Категория: Манипуляция фактами</p>
          <p className="mb-4">
            При сравнении текстов обнаружены существенные различия в цифрах, датах и формулировках.
            Информация намеренно искажена для усиления эмоционального воздействия.
          </p>
          <div className="wf-box h-32 mt-auto">
            <span className="text-gray-500 text-sm">График / Статистика</span>
          </div>
        </div>
      </main>
    </div>
  );
}
