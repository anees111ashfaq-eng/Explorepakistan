import { Star, Quote } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import './TestimonialsSection.css';

export function TestimonialsSection({ reviews }) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="section section--muted">
      <Container>
        <SectionHeader
          eyebrow="Traveler Notes"
          title="Stories from the Trail"
          subtitle="Verified reflections from travelers who explored Pakistan’s northern valleys and historic cities."
          align="center"
        />

        <div className="grid-3">
          {reviews.slice(0, 3).map((review) => (
            <article key={review._id || `${review.destinationSlug}-${review.authorName}`} className="testimonial-card">
              <div className="testimonial-card__header">
                <Quote size={22} className="testimonial-card__quote" />
                <span className="testimonial-card__rating">
                  <Star size={14} fill="currentColor" /> {review.rating}.0
                </span>
              </div>
              <h3 className="testimonial-card__title">{review.title}</h3>
              <p className="testimonial-card__body">“{review.comment}”</p>
              <div className="testimonial-card__author">
                <strong>{review.authorName}</strong>
                <span>
                  {review.country} · {review.visitedMonth}
                </span>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
