import { Compass } from 'lucide-react';
import './EmptyState.css';

export function EmptyState({
  title = 'Nothing found',
  description = 'Try adjusting your filters or search terms.',
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Compass size={28} />
      </div>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__desc">{description}</p>
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
