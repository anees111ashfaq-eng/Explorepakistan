import { Calendar, Users, MapPin, Check } from 'lucide-react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';
import { ScenicArt } from '../common/ScenicArt.jsx';
import './PackageCard.css';

export function PackageCard({ tourPackage, onBook }) {
  return (
    <Card className="pkg-card">
      <div className="pkg-card__media">
        <ScenicArt theme={tourPackage.visualTheme} height={190} />
        <div className="pkg-card__badge-row">
          <Badge tone="primary">{tourPackage.difficulty}</Badge>
          <span className="pkg-card__price">
            ${tourPackage.priceUsd} <small>/ person</small>
          </span>
        </div>
      </div>

      <div className="pkg-card__body">
        <div className="pkg-card__region">
          <MapPin size={14} />
          <span>
            {tourPackage.region} · Departs {tourPackage.departureCity}
          </span>
        </div>

        <h3 className="pkg-card__title">{tourPackage.title}</h3>
        <p className="pkg-card__summary">{tourPackage.summary}</p>

        <ul className="pkg-card__included">
          {(tourPackage.included || []).slice(0, 3).map((item) => (
            <li key={item}>
              <Check size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pkg-card__footer">
          <div className="pkg-card__specs">
            <span>
              <Calendar size={14} /> {tourPackage.durationDays} Days
            </span>
            <span>
              <Users size={14} /> Max {tourPackage.groupSizeMax}
            </span>
          </div>
          <Button variant="primary" size="sm" onClick={() => onBook(tourPackage)}>
            Reserve Spot
          </Button>
        </div>
      </div>
    </Card>
  );
}
