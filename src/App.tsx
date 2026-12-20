import { useEffect, useState } from 'react';
import { getTeaList } from './api/generated/teahub';
import type { TeaResponse } from './api/generated/models';
import { TeaCard } from './components/TeaCard';
import './App.css';

function App() {
  const [teas, setTeas] = useState<TeaResponse[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTeas() {
      try {
        const response = await getTeaList(undefined, {
          signal: controller.signal,
        });

        if (response.status < 200 || response.status >= 300) {
          throw new Error(`HTTP ${response.status}`);
        }

        setTeas(response.data.content);
        setError(null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : 'Ошибка загрузки');
        }
      }
    }

    void loadTeas();

    return () => controller.abort();
  }, [refresh]);

  return (
    <main>
      <h1>Чайная коллекция TeaHub</h1>

      <button onClick={() => setRefresh(value => value + 1)}>Обновить</button>

      {error && <p role="alert">{error}</p>}

      {teas.map(tea => (
        <TeaCard key={tea.id} name={tea.name} origin={`${tea.originCountry}, ${tea.originRegion}`} notes={tea.notes} />
      ))}
    </main>
  );
}

export default App;
