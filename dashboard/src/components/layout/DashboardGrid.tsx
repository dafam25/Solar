import type { PropsWithChildren } from 'react';
import styles from './DashboardGrid.module.css';

export type GridSpan = 3 | 4 | 5 | 6 | 7 | 8 | 12;

export function DashboardGrid({ children }: PropsWithChildren) {
  return <div className={styles.grid}>{children}</div>;
}

export function GridItem({ span, children }: PropsWithChildren<{ span: GridSpan }>) {
  return <div className={styles[`span${span}`]}>{children}</div>;
}
