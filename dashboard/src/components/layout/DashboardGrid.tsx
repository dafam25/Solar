import type { PropsWithChildren } from 'react';
import styles from './DashboardGrid.module.css';

export type GridSpan = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 12;

export function DashboardGrid({ children }: PropsWithChildren) {
  return <div className={styles.grid}>{children}</div>;
}

export function GridItem({ span, children }: PropsWithChildren<{ span: GridSpan }>) {
  return <div className={styles[`span${span}`]}>{children}</div>;
}

/** A GridItem whose children stack vertically with the same rhythm as the grid gap — used to pair two panels into one column. */
export function GridStack({ span, children }: PropsWithChildren<{ span: GridSpan }>) {
  return (
    <div className={styles[`span${span}`]}>
      <div className={styles.stack}>{children}</div>
    </div>
  );
}
