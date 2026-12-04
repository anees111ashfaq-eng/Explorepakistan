import { Search } from 'lucide-react';
import {
  REGION_FILTER_OPTIONS,
  CATEGORY_FILTER_OPTIONS,
  DIFFICULTY_FILTER_OPTIONS,
} from '../../data/travelMeta.js';
import './DestinationFilters.css';

export function DestinationFilters({ filters, onChange, onReset }) {
  return (
    <div className="dest-filters">
      <div className="dest-filters__search">
        <Search size={18} className="dest-filters__search-icon" />
        <input
          type="search"
          className="form-control dest-filters__search-input"
          placeholder="Search valleys, peaks, cities..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          aria-label="Search destinations"
        />
      </div>

      <select
        className="form-control"
        value={filters.region}
        onChange={(e) => onChange('region', e.target.value)}
        aria-label="Filter by region"
      >
        {REGION_FILTER_OPTIONS.map((region) => (
          <option key={region} value={region}>
            {region === 'All' ? 'All Regions' : region}
          </option>
        ))}
      </select>

      <select
        className="form-control"
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value)}
        aria-label="Filter by category"
      >
        {CATEGORY_FILTER_OPTIONS.map((category) => (
          <option key={category} value={category}>
            {category === 'All' ? 'All Experiences' : category}
          </option>
        ))}
      </select>

      <select
        className="form-control"
        value={filters.difficulty}
        onChange={(e) => onChange('difficulty', e.target.value)}
        aria-label="Filter by difficulty"
      >
        {DIFFICULTY_FILTER_OPTIONS.map((level) => (
          <option key={level} value={level}>
            {level === 'All' ? 'All Difficulty Levels' : level}
          </option>
        ))}
      </select>

      <button type="button" className="dest-filters__reset" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
