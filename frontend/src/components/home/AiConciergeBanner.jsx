import { Sparkles, ArrowRight, Compass, CalendarCheck } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { Button } from '../common/Button.jsx';
import './AiConciergeBanner.css';

export function AiConciergeBanner() {
  return (
    <section className="section">
      <Container>
        <div className="ai-banner">
          <div className="ai-banner__copy">
            <span className="ai-banner__eyebrow">
              <Sparkles size={14} /> Powered by Google Gemini AI
            </span>
            <h2>Meet Your Private Pakistan Travel Concierge</h2>
            <p>
              Ask about mountain pass openings, seasonal blossom timing, or generate a tailored
              day-by-day luxury itinerary across Gilgit-Baltistan, Swat, and Lahore in seconds.
            </p>
            <div className="ai-banner__actions">
              <Button to="/ai-assistant" variant="accent" size="lg">
                Launch AI Travel Assistant <ArrowRight size={18} />
              </Button>
            </div>
          </div>

          <div className="ai-banner__preview">
            <div className="ai-banner__card">
              <Compass size={18} />
              <div>
                <strong>Conversational Concierge</strong>
                <span>Real-time advice on routes, altitude acclimatization, and local heritage.</span>
              </div>
            </div>
            <div className="ai-banner__card">
              <CalendarCheck size={18} />
              <div>
                <strong>Instant Day-by-Day Planner</strong>
                <span>Structured itineraries with budget estimates, stays, and permit guidance.</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
