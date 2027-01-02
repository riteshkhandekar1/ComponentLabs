import { useState } from 'react';
import { Icon } from './Icon';

interface PerformanceLabProps {
  recordCount: number;
  records: object[];
}

interface BenchmarkResult {
  duration: number;
  matched: number;
  mountedRows: number;
}

export function PerformanceLab({ recordCount, records }: PerformanceLabProps) {
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [running, setRunning] = useState(false);

  function runBenchmark() {
    setRunning(true);
    requestAnimationFrame(() => {
      const start = performance.now();
      const matched = records
        .filter((record) =>
          Object.values(record).some((value) => String(value).toLocaleLowerCase().includes('a')),
        )
        .sort((left, right) =>
          String((left as { name?: string }).name ?? '').localeCompare(
            String((right as { name?: string }).name ?? ''),
          ),
        );
      const duration = performance.now() - start;
      setResult({
        duration,
        matched: matched.length,
        mountedRows: document.querySelectorAll('.data-table tbody tr').length,
      });
      setRunning(false);
    });
  }

  return (
    <section className="engineering-note" id="methodology">
      <div className="performance-intro">
        <span className="eyebrow">
          <Icon name="activity" size={14} />
          Performance lab
        </span>
        <h2>Large data, small render surface.</h2>
        <button className="button secondary performance-run" type="button" onClick={runBenchmark}>
          <Icon name="play" size={14} />
          {running ? 'Running benchmark…' : result ? 'Run benchmark again' : 'Run local benchmark'}
        </button>
      </div>
      <div>
        <p>
          Measure filtering and sorting the active in-memory dataset in this browser. Rendering
          remains virtualized, so only visible rows are mounted in the DOM.
        </p>
        <div className="benchmark-metrics" aria-live="polite">
          <div>
            <strong>{recordCount.toLocaleString()}</strong>
            <span>Records</span>
          </div>
          <div>
            <strong>
              {result ? `${result.duration.toFixed(1)} ms` : 'Not measured'}
            </strong>
            <span>Filter + sort</span>
          </div>
          <div>
            <strong>{result ? result.mountedRows : '—'}</strong>
            <span>DOM rows</span>
          </div>
          <div>
            <strong>{result ? result.matched.toLocaleString() : '—'}</strong>
            <span>Matches</span>
          </div>
        </div>
      </div>
    </section>
  );
}
