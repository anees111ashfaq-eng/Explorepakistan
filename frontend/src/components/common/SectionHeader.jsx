import './SectionHeader.css';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  action = null,
}) {
  return (
    <div className={`section-header section-header--${align}`}>
      <div className="section-header__copy">
        {eyebrow && <span className="section-header__eyebrow">{eyebrow}</span>}
        <h2 className="section-header__title">{title}</h2>
        {subtitle && <p className="section-header__subtitle">{subtitle}</p>}
      </div>
      {action && <div className="section-header__action">{action}</div>}
    </div>
  );
}
