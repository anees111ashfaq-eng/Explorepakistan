import './Card.css';

export function Card({ children, className = '', hoverable = true }) {
  return (
    <article className={`card ${hoverable ? 'card--hoverable' : ''} ${className}`.trim()}>
      {children}
    </article>
  );
}
