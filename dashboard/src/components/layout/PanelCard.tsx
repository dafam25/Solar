import type { PropsWithChildren, ReactNode } from 'react';
import styles from './PanelCard.module.css';

interface PanelCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  glow?: boolean;
  bodyClassName?: string;
}

export function PanelCard({
  title,
  subtitle,
  action,
  glow = false,
  bodyClassName,
  children,
}: PropsWithChildren<PanelCardProps>) {
  return (
    <section className={glow ? `${styles.panel} ${styles.glow}` : styles.panel}>
      <header className={styles.head}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
        {action ? <div className={styles.action}>{action}</div> : null}
      </header>
      <div className={bodyClassName ? `${styles.body} ${bodyClassName}` : styles.body}>{children}</div>
    </section>
  );
}
