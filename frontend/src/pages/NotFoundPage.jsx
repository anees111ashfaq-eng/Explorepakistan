import { Container } from '../components/common/Container.jsx';
import { Button } from '../components/common/Button.jsx';

export function NotFoundPage() {
  return (
    <section className="section">
      <Container narrow>
        <div style={{ textAlign: 'center', paddingBlock: '3rem' }}>
          <h1 style={{ fontSize: 'var(--text-4xl)', marginBottom: '0.75rem' }}>404</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            The trail you are looking for does not exist. Let us guide you back to base camp.
          </p>
          <Button to="/" variant="primary">
            Return Home
          </Button>
        </div>
      </Container>
    </section>
  );
}
