import { Link } from 'react-router-dom';
import { MapPin, Star, Clock, ArrowRight, Wallet } from 'lucide-react';
import { Card } from '../common/Card.jsx';
import { Badge } from '../common/Badge.jsx';
import { ScenicArt } from '../common/ScenicArt.jsx';
import './DestinationCard.css';

export function DestinationCard({ destination }) {
  const midBudget = destination.estimatedBudget?.midRangePerDayUsd;

  return (
    <Card className="dest-card">
      <div className="dest-card__media">
        <ScenicArt theme={destination.visualTheme} alt={destination.name} height={215} />
        <div className="dest-card__overlay-top">
          <Badge tone="accent">{destination.category}</Badge>
          <span className="dest-card__rating">
            <Star size={14} fill="currentColor" />
            {Number(destination.rating || 4.8).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="dest-card__body">
        <div className="dest-card__region">
          <MapPin size={14} />
          <span>{destination.region}</span>
        </div>
        <h3 className="dest-card__title">{destination.name}</h3>
        <p className="dest-card__tagline">{destination.tagline}</p>

        <div className="dest-card__meta">
          <span>
            <Clock size={14} /> {destination.estimatedDays} days
          </span>
          {midBudget ? (
            <span>
              <Wallet size={14} /> ~${midBudget}/day
            </span>
          ) : (
            <span>{destination.bestSeason}</span>
          )}
        </div>

        <Link to={`/destinations/${destination.slug}`} className="dest-card__cta">
          Explore destination <ArrowRight size={16} />
        </Link>
      </div>
    </Card>
  );
}
