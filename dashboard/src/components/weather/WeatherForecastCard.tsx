import type { WeatherCondition, WeatherDay } from '../../types/energy';
import { PanelCard } from '../layout/PanelCard';
import styles from './WeatherForecastCard.module.css';

interface WeatherForecastCardProps {
  weather: WeatherDay[];
}

function WeatherIcon({ condition }: { condition: WeatherCondition }) {
  if (condition === 'sunny') {
    return (
      <svg viewBox="0 0 24 24">
        <circle cx={12} cy={12} r={5} fill="#f5b83d" />
        <g stroke="#f5b83d" strokeWidth={1.8} strokeLinecap="round">
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
        </g>
      </svg>
    );
  }
  if (condition === 'rain') {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M7 15a4 4 0 0 1-.6-7.96A5 5 0 0 1 16 5.2 4.5 4.5 0 0 1 17.5 14.9H7Z" fill="none" stroke="#8ea3bd" strokeWidth={1.8} />
        <g stroke="#38bdf8" strokeWidth={1.8} strokeLinecap="round">
          <path d="M8 18v3M12 18v3M16 18v3" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24">
      <circle cx={8} cy={9} r={3.4} fill="#f5b83d" />
      <path d="M9 18a4 4 0 0 1-.4-7.98A5 5 0 0 1 18 9.6 4.5 4.5 0 0 1 19.5 18.4H9Z" fill="none" stroke="#8ea3bd" strokeWidth={1.7} />
    </svg>
  );
}

export function WeatherForecastCard({ weather }: WeatherForecastCardProps) {
  return (
    <PanelCard title="Weather Forecast" subtitle="Ambon, Maluku">
      <div className={styles.row}>
        {weather.map((day) => (
          <div key={day.day} className={styles.day}>
            <div className={styles.name}>{day.day}</div>
            <div className={styles.icon}>
              <WeatherIcon condition={day.condition} />
            </div>
            <div className={styles.temp}>{day.tempC}°</div>
            <div className={styles.cond}>{day.label}</div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
