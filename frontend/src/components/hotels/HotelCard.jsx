import { MapPin, Star, Check } from 'lucide-react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';
import { ScenicArt } from '../common/ScenicArt.jsx';
import './HotelCard.css';

export function HotelCard({ hotel, onInquire }) {
  return (
    <Card className="hotel-card">
      <div className="hotel-card__media">
        <ScenicArt theme={hotel.visualTheme || 'luxury-hotel'} alt={hotel.name} height={220} />
        <div className="hotel-card__overlay">
          <Badge tone="accent">{hotel.tier}</Badge>
          <span className="hotel-card__rating">
            <Star size={14} fill="currentColor" /> {Number(hotel.rating || 4.8).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="hotel-card__body">
        <div className="hotel-card__location">
          <MapPin size={14} />
          <span>{hotel.location}</span>
        </div>

        <h3 className="hotel-card__title">{hotel.name}</h3>
        <p className="hotel-card__tagline">{hotel.tagline}</p>

        <ul className="hotel-card__amenities">
          {(hotel.amenities || []).slice(0, 4).map((amenity) => (
            <li key={amenity}>
              <Check size={13} />
              <span>{amenity}</span>
            </li>
          ))}
        </ul>

        <div className="hotel-card__footer">
          <div>
            <span className="hotel-card__rate-label">From</span>
            <strong className="hotel-card__rate">
              ${hotel.pricePerNightUsd} <small>/ night</small>
            </strong>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onInquire && onInquire(hotel)}
            to={!onInquire ? '/contact' : undefined}
          >
            Request Stay
          </Button>
        </div>
      </div>
    </Card>
  );
}
