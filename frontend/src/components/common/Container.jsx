import './Container.css';

export function Container({ children, className = '', narrow = false }) {
  return (
    <div className={`container ${narrow ? 'container--narrow' : ''} ${className}`.trim()}>
      {children}
    </div>
  );
}
