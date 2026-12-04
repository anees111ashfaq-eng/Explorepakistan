import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  CalendarRange,
  MessageSquare,
  Compass,
  ShieldAlert,
  Luggage,
  GitCompare,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { REGION_FILTER_OPTIONS } from '../data/travelMeta.js';
import {
  sendAiChat,
  fetchAiChatHistory,
  generateAiTravelPlan,
  compareAiDestinations,
  checkAiHealth,
} from '../services/aiService.js';
import './AiAssistantPage.css';

const SELECTABLE_REGIONS = REGION_FILTER_OPTIONS.filter((r) => r !== 'All');

const DESTINATION_NAMES = [
  'Hunza Valley',
  'Skardu & Shigar',
  'Swat Valley',
  'Murree & Patriata Hills',
  'Naran & Kaghan Valley',
  'Islamabad',
  'Walled City of Lahore',
  'Fairy Meadows',
];

const PROMPT_GROUPS = [
  {
    category: 'Personalized & Budget',
    prompts: [
      'Recommend a 7-day northern Pakistan trip under $950 per person in July',
      'Suggest a romantic luxury honeymoon route in Hunza and Skardu',
    ],
  },
  {
    category: 'Suggested Activities',
    prompts: [
      'Top cultural, culinary, and outdoor activities in Lahore and Islamabad',
      'Best adventure hikes and photography spots around Fairy Meadows & Naran',
    ],
  },
  {
    category: 'Travel FAQs (Live AI)',
    prompts: [
      'Do international tourists need special permits or NOCs for Gilgit-Baltistan?',
      'What is the safest way to travel between Islamabad, Skardu, and Hunza?',
    ],
  },
];

const WELCOME_MESSAGE = {
  role: 'model',
  text: 'Assalam-o-Alaikum! I am your Explore Pakistan AI Concierge powered by Google Gemini. Ask me for personalized route recommendations, budget breakdowns, destination comparisons, activities, or practical travel FAQs.',
};

const STORAGE_KEY = 'explore_pakistan_chat_session_id';

export function AiAssistantPage() {
  const [activeTab, setActiveTab] = useState('chat');
  const [aiStatus, setAiStatus] = useState(null);

  // Chat state
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([WELCOME_MESSAGE]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const messagesEndRef = useRef(null);
  const hasLoadedInitialHistory = useRef(false);

  // Structured Itinerary Planner state
  const [planForm, setPlanForm] = useState({
    regions: ['Gilgit-Baltistan'],
    days: 6,
    travelers: 2,
    budgetLevel: 'moderate',
    startMonth: 'June 2027',
    departureCity: 'Islamabad',
    interests: 'Mountain viewpoints, heritage forts, local food',
  });
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState('');

  // Comparison state
  const [compareDestinationsList, setCompareDestinationsList] = useState([
    'Hunza Valley',
    'Skardu & Shigar',
  ]);
  const [compareForm, setCompareForm] = useState({
    travelMonth: 'July',
    budgetLevel: 'moderate',
    travelStyle: 'Scenic peaks & luxury lodges',
  });
  const [comparisonResult, setComparisonResult] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState('');

  useEffect(() => {
    checkAiHealth()
      .then((res) => setAiStatus(res))
      .catch(() => setAiStatus({ configured: false }));
  }, []);

  useEffect(() => {
    if (!sessionId || hasLoadedInitialHistory.current) return;
    hasLoadedInitialHistory.current = true;
    fetchAiChatHistory(sessionId)
      .then((session) => {
        if (session?.messages?.length > 0) {
          setChatMessages([WELCOME_MESSAGE, ...session.messages]);
        }
      })
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const startNewChat = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSessionId('');
    setChatMessages([WELCOME_MESSAGE]);
    setChatError('');
  };

  const submitChat = async (textOverride) => {
    const prompt = (textOverride ?? chatInput).trim();
    if (!prompt || chatLoading) return;

    const historySnapshot = chatMessages
      .filter((m) => m !== WELCOME_MESSAGE)
      .map((m) => ({ role: m.role, text: m.text }));

    setChatError('');
    setChatMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    if (!textOverride) setChatInput('');
    setChatLoading(true);

    try {
      const data = await sendAiChat({
        message: prompt,
        sessionId: sessionId || undefined,
        history: historySnapshot,
      });
      if (data.sessionId) {
        hasLoadedInitialHistory.current = true;
        setSessionId(data.sessionId);
        localStorage.setItem(STORAGE_KEY, data.sessionId);
      }
      if (data.model) {
        setAiStatus((prev) => ({ ...(prev || {}), configured: true, model: data.model }));
      }
      setChatMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err) {
      setChatError(err.message || 'Could not reach the Gemini AI service.');
    } finally {
      setChatLoading(false);
    }
  };

  const toggleRegion = (region) => {
    setPlanForm((prev) => {
      const exists = prev.regions.includes(region);
      if (exists && prev.regions.length === 1) return prev;
      return {
        ...prev,
        regions: exists ? prev.regions.filter((r) => r !== region) : [...prev.regions, region],
      };
    });
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    setPlanLoading(true);
    setPlanError('');
    try {
      const result = await generateAiTravelPlan(planForm);
      if (result?.modelUsed) {
        setAiStatus((prev) => ({ ...(prev || {}), configured: true, model: result.modelUsed }));
      }
      setGeneratedPlan(result);
    } catch (err) {
      setPlanError(err.message || 'Could not generate AI travel plan.');
    } finally {
      setPlanLoading(false);
    }
  };

  const toggleCompareDest = (name) => {
    setCompareDestinationsList((prev) => {
      if (prev.includes(name)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== name);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), name];
      }
      return [...prev, name];
    });
  };

  const handleCompareSubmit = async (e) => {
    e.preventDefault();
    setCompareLoading(true);
    setCompareError('');
    try {
      const result = await compareAiDestinations({
        destinations: compareDestinationsList,
        ...compareForm,
      });
      if (result?.modelUsed) {
        setAiStatus((prev) => ({ ...(prev || {}), configured: true, model: result.modelUsed }));
      }
      setComparisonResult(result);
    } catch (err) {
      setCompareError(err.message || 'Could not generate destination comparison.');
    } finally {
      setCompareLoading(false);
    }
  };

  return (
    <section className="section section--muted">
      <Container>
        <div className="ai-header-row">
          <SectionHeader
            eyebrow="Google Gemini Concierge"
            title="AI Travel Assistant & Route Architect"
            subtitle="Real-time Gemini chatbot, budget-based itinerary builder, destination comparisons, and travel FAQs."
          />
          {aiStatus && (
            <Badge tone={aiStatus.configured ? 'primary' : 'accent'}>
              <Sparkles size={13} />
              {aiStatus.configured
                ? `Live Gemini (${aiStatus.model || 'gemini-3-flash-preview'})`
                : 'Add GEMINI_API_KEY in backend/.env'}
            </Badge>
          )}
        </div>

        <div className="ai-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chat'}
            className={`ai-tab ${activeTab === 'chat' ? 'ai-tab--active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={17} /> AI Concierge Chat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'planner'}
            className={`ai-tab ${activeTab === 'planner' ? 'ai-tab--active' : ''}`}
            onClick={() => setActiveTab('planner')}
          >
            <CalendarRange size={17} /> Itinerary &amp; Budget Planner
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'compare'}
            className={`ai-tab ${activeTab === 'compare' ? 'ai-tab--active' : ''}`}
            onClick={() => setActiveTab('compare')}
          >
            <GitCompare size={17} /> Compare Destinations
          </button>
        </div>

        {activeTab === 'chat' && (
          <div className="ai-chat-shell">
            <aside className="ai-chat-prompts">
              <div className="ai-chat-prompts__top">
                <span className="ai-chat-prompts__label">Quick Prompts &amp; FAQs</span>
                <button type="button" className="ai-new-chat-btn" onClick={startNewChat}>
                  <PlusCircle size={14} /> New Chat
                </button>
              </div>

              {PROMPT_GROUPS.map((group) => (
                <div key={group.category} className="ai-prompt-group">
                  <span className="ai-prompt-group__title">
                    <HelpCircle size={12} /> {group.category}
                  </span>
                  <div className="ai-chat-prompts__list">
                    {group.prompts.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        className="ai-prompt-chip"
                        onClick={() => submitChat(sample)}
                        disabled={chatLoading}
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </aside>

            <div className="ai-chat-panel">
              <div className="ai-chat-messages">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`ai-bubble ai-bubble--${msg.role}`}>
                    <span className="ai-bubble__sender">
                      {msg.role === 'user' ? 'You' : 'Explore Pakistan Gemini Concierge'}
                    </span>
                    <div className="ai-bubble__text">{msg.text}</div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="ai-bubble ai-bubble--model">
                    <span className="ai-bubble__sender">Explore Pakistan Gemini Concierge</span>
                    <div className="ai-typing">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {chatError && <div className="alert alert--error" style={{ margin: '0 1rem' }}>{chatError}</div>}

              <form
                className="ai-chat-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitChat();
                }}
              >
                <input
                  type="text"
                  className="form-control"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about budgets, activities, Hunza vs Skardu, or travel FAQs..."
                  aria-label="Message AI Travel Assistant"
                />
                <Button type="submit" disabled={chatLoading || !chatInput.trim()}>
                  <Send size={16} /> Send
                </Button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'planner' && (
          <div className="ai-planner-grid">
            <form className="ai-planner-form" onSubmit={handlePlanSubmit}>
              <h3>Trip &amp; Budget Parameters</h3>

              {planError && <div className="alert alert--error">{planError}</div>}

              <div className="form-field">
                <span className="form-label">Select Regions</span>
                <div className="ai-region-chips">
                  {SELECTABLE_REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      className={`region-chip ${planForm.regions.includes(region) ? 'region-chip--active' : ''}`}
                      onClick={() => toggleRegion(region)}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="plan-days">Duration (Days)</label>
                  <input
                    id="plan-days"
                    type="number"
                    min={1}
                    max={30}
                    className="form-control"
                    value={planForm.days}
                    onChange={(e) => setPlanForm({ ...planForm, days: Number(e.target.value) })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="plan-guests">Travelers</label>
                  <input
                    id="plan-guests"
                    type="number"
                    min={1}
                    max={20}
                    className="form-control"
                    value={planForm.travelers}
                    onChange={(e) => setPlanForm({ ...planForm, travelers: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="plan-budget">Budget Tier</label>
                  <select
                    id="plan-budget"
                    className="form-control"
                    value={planForm.budgetLevel}
                    onChange={(e) => setPlanForm({ ...planForm, budgetLevel: e.target.value })}
                  >
                    <option value="budget">Budget Explorer (~$60/day)</option>
                    <option value="moderate">Comfort (~$140/day)</option>
                    <option value="luxury">Signature Luxury (~$280+/day)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="plan-month">Target Month</label>
                  <input
                    id="plan-month"
                    className="form-control"
                    value={planForm.startMonth}
                    onChange={(e) => setPlanForm({ ...planForm, startMonth: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="plan-city">Departure City</label>
                <input
                  id="plan-city"
                  className="form-control"
                  value={planForm.departureCity}
                  onChange={(e) => setPlanForm({ ...planForm, departureCity: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="plan-interests">Preferred Activities &amp; Interests</label>
                <textarea
                  id="plan-interests"
                  rows={3}
                  className="form-control"
                  value={planForm.interests}
                  onChange={(e) => setPlanForm({ ...planForm, interests: e.target.value })}
                />
              </div>

              <Button type="submit" size="lg" disabled={planLoading}>
                <Sparkles size={17} /> {planLoading ? 'Crafting Itinerary...' : 'Generate AI Itinerary'}
              </Button>
            </form>

            <div className="ai-planner-output">
              {!generatedPlan && !planLoading && (
                <div className="ai-planner-placeholder">
                  <Compass size={34} />
                  <h3>Your Tailored Route Appears Here</h3>
                  <p>
                    Choose your provinces, budget tier, and interests to generate a structured
                    Gemini itinerary with daily activities, stays, and permit guidance.
                  </p>
                </div>
              )}

              {planLoading && (
                <div className="ai-planner-placeholder">
                  <div className="loading-state__spinner" />
                  <p>Consulting Gemini travel planner...</p>
                </div>
              )}

              {generatedPlan && !planLoading && (
                <article className="ai-plan-result animate-fade-up">
                  <div className="ai-plan-result__head">
                    <Badge tone="primary">{generatedPlan.recommendedSeason || generatedPlan.startMonth}</Badge>
                    {generatedPlan.estimatedCostPerPersonUsd > 0 && (
                      <Badge tone="accent">~${generatedPlan.estimatedCostPerPersonUsd} / person</Badge>
                    )}
                  </div>
                  <h3>{generatedPlan.title}</h3>
                  <p className="ai-plan-result__summary">{generatedPlan.summary}</p>

                  <div className="ai-plan-days">
                    {(generatedPlan.itinerary || []).map((item) => (
                      <div key={item.day} className="ai-plan-day">
                        <div className="ai-plan-day__num">Day {item.day}</div>
                        <div className="ai-plan-day__content">
                          <h4>
                            {item.title} <span>· {item.location}</span>
                          </h4>
                          <ul>
                            {(item.activities || []).map((act) => (
                              <li key={act}>{act}</li>
                            ))}
                          </ul>
                          {item.staySuggestion && (
                            <p className="ai-plan-day__stay">
                              <strong>Stay:</strong> {item.staySuggestion}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid-2" style={{ marginTop: '1.5rem' }}>
                    {generatedPlan.packingEssentials?.length > 0 && (
                      <div className="ai-plan-note">
                        <h5>
                          <Luggage size={16} /> Packing Essentials
                        </h5>
                        <ul>
                          {generatedPlan.packingEssentials.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {generatedPlan.safetyAndPermits?.length > 0 && (
                      <div className="ai-plan-note">
                        <h5>
                          <ShieldAlert size={16} /> Advisories &amp; Permits
                        </h5>
                        <ul>
                          {generatedPlan.safetyAndPermits.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              )}
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <div className="ai-planner-grid">
            <form className="ai-planner-form" onSubmit={handleCompareSubmit}>
              <h3>Compare 2–3 Destinations</h3>
              {compareError && <div className="alert alert--error">{compareError}</div>}

              <div className="form-field">
                <span className="form-label">Select Destinations ({compareDestinationsList.length}/3)</span>
                <div className="ai-region-chips">
                  {DESTINATION_NAMES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`region-chip ${compareDestinationsList.includes(name) ? 'region-chip--active' : ''}`}
                      onClick={() => toggleCompareDest(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="cmp-month">Travel Month</label>
                  <input
                    id="cmp-month"
                    className="form-control"
                    value={compareForm.travelMonth}
                    onChange={(e) => setCompareForm({ ...compareForm, travelMonth: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cmp-budget">Budget Level</label>
                  <select
                    id="cmp-budget"
                    className="form-control"
                    value={compareForm.budgetLevel}
                    onChange={(e) => setCompareForm({ ...compareForm, budgetLevel: e.target.value })}
                  >
                    <option value="budget">Budget</option>
                    <option value="moderate">Moderate</option>
                    <option value="luxury">Luxury</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cmp-style">Travel Priorities</label>
                <input
                  id="cmp-style"
                  className="form-control"
                  value={compareForm.travelStyle}
                  onChange={(e) => setCompareForm({ ...compareForm, travelStyle: e.target.value })}
                />
              </div>

              <Button type="submit" size="lg" disabled={compareLoading}>
                <GitCompare size={17} /> {compareLoading ? 'Comparing via Gemini...' : 'Compare Now'}
              </Button>
            </form>

            <div className="ai-planner-output">
              {!comparisonResult && !compareLoading && (
                <div className="ai-planner-placeholder">
                  <GitCompare size={34} />
                  <h3>Side-by-Side Gemini Comparison</h3>
                  <p>
                    Pick any 2 or 3 Pakistan destinations (such as Hunza vs Skardu or Murree vs
                    Naran Kaghan) to compare daily budgets, accessibility, and activities.
                  </p>
                </div>
              )}

              {compareLoading && (
                <div className="ai-planner-placeholder">
                  <div className="loading-state__spinner" />
                  <p>Comparing destinations with Gemini...</p>
                </div>
              )}

              {comparisonResult && !compareLoading && (
                <div className="animate-fade-up">
                  <p className="ai-plan-result__summary">{comparisonResult.overview}</p>
                  <div className="ai-compare-verdict">
                    <strong>Concierge Recommendation:</strong> {comparisonResult.winnerSummary}
                  </div>
                  <div className="ai-compare-cards">
                    {(comparisonResult.destinations || []).map((dest) => (
                      <article key={dest.name} className="ai-compare-card">
                        <div className="ai-compare-card__head">
                          <h4>{dest.name}</h4>
                          <Badge tone="accent">${dest.estimatedDailyBudgetUsd}/day</Badge>
                        </div>
                        <p className="ai-compare-card__best">
                          <strong>Best For:</strong> {dest.bestFor}
                        </p>
                        <p className="ai-compare-card__access">
                          <strong>Access:</strong> {dest.accessibility}
                        </p>
                        <div className="ai-compare-card__list">
                          <strong>Suggested Activities</strong>
                          <ul>
                            {(dest.suggestedActivities || []).map((a) => (
                              <li key={a}>{a}</li>
                            ))}
                          </ul>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
