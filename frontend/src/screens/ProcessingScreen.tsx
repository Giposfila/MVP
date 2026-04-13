import { useState, useEffect } from 'react';

interface Props {
  onCancel: () => void;
}

export default function ProcessingScreen({ onCancel }: Props) {
  const [step, setStep] = useState(0);

  const steps = [
    { text: 'Поиск первоисточников', done: true },
    { text: 'Сверка цифр и фактов', done: false, active: true },
    { text: 'Анализ противоречий', done: false }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev < 2 ? prev + 1 : prev));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <header className="wf-header opacity-50">
        <div className="font-bold text-xl">[LOGO] FACTGLASS</div>
      </header>

      <main className="flex flex-col justify-center items-center h-[70vh] px-4">
        <div className="w-24 h-24 border-8 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-8"></div>

        <h2 className="text-2xl font-bold mb-8">Ищем в официальных реестрах...</h2>

        <div className="w-full max-w-md border-2 border-gray-300 p-6 bg-white space-y-4">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-4 text-gray-800">
              <span className={`w-6 h-6 flex items-center justify-center border-2 rounded-full ${
                s.done ? 'bg-gray-800 border-gray-800 text-white' :
                s.active ? 'border-gray-800 animate-pulse' : 'border-gray-300'
              }`}>
                {s.done ? '✓' : s.active ? '↻' : ''}
              </span>
              <span className={`font-bold ${s.done ? 'line-through text-gray-500' : s.active ? 'text-lg' : 'text-gray-400'}`}>
                {s.text}
              </span>
            </div>
          ))}
        </div>

        <button className="wf-btn mt-12" onClick={onCancel}>
          Отменить проверку
        </button>
      </main>
    </div>
  );
}
