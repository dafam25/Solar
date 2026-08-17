import styles from './StatTile.module.css';

interface StatTileProps {
  label: string;
  value: string;
  unit?: string;
  caption?: string;
}

export function StatTile({ label, value, unit, caption }: StatTileProps) {
  return (
    <div className={styles.tile}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      {caption ? <div className={styles.caption}>{caption}</div> : null}
    </div>
  );
}
