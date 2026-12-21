import React, { useState } from 'react';
import { ProductCard } from '../../components/ProductCard.jsx';
import { OFFLINE_FILTERS, PRICE_FILTERS } from '../../marketplace.js';

export default function ToolsPage({
  active, categoryTiles, activeCat, setActiveCat, filters, setFilters,
  filterValues, clearFilters, searchTerm, sort, setSort, filtered, cardProps
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const advancedCount = Object.values(filters || {}).filter((v) => v && v !== 'all').length;
  const hasQuery = !!String(searchTerm || '').trim();
  const FILTER_LABELS = {
    price: 'Price', crop: 'Crop', livestock: 'Livestock', farming: 'Farming type',
    region: 'Region', language: 'Language', device: 'Device', offline: 'Offline use',
    platform: 'Compatibility', pricing: 'Pricing model', sub: 'Subcategory'
  };
  const OFFLINE_VALUE = { full: 'Works fully offline', some: 'Some offline use', online: 'Online only' };

  function setFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function pickCategory(name) {
    setActiveCat(name);
    setFilters((prev) => ({ ...prev, sub: 'all' }));
  }

  const selects = [
    ['price', 'Price', PRICE_FILTERS.map(([value, label]) => ({ value, label }))],
    ['crop', 'Crop', filterValues.crops.map((v) => ({ value: v, label: v }))],
    ['livestock', 'Livestock', filterValues.livestock.map((v) => ({ value: v, label: v }))],
    ['farming', 'Farming type', filterValues.farming.map((v) => ({ value: v, label: v }))],
    ['region', 'Location / region', filterValues.regions.map((v) => ({ value: v, label: v }))],
    ['language', 'Language', filterValues.languages.map((v) => ({ value: v, label: v }))],
    ['device', 'Device', filterValues.devices.map((v) => ({ value: v, label: v }))],
    ['offline', 'Offline use', OFFLINE_FILTERS.map(([value, label]) => ({ value, label }))],
    ['platform', 'Compatibility', filterValues.platforms.map((v) => ({ value: v, label: v }))],
    ['pricing', 'Pricing model', filterValues.pricing.map((v) => ({ value: v, label: v }))],
    ['sub', 'Subcategory', filterValues.subcategories.map((v) => ({ value: v, label: v }))]
  ];

  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head">
          <h1>Explore the marketplace</h1>
          <p>The complete agricultural tools directory · search by name, crop or problem</p>
        </div>

        <div className="filter-bar category-bar">
          {[{ name: 'All', count: categoryTiles.reduce((n, c) => n + c.count, 0) }, ...categoryTiles].map((cat) => (
            <button key={cat.name} className={'chip' + (activeCat === cat.name ? ' active' : '')} onClick={() => pickCategory(cat.name)}>
              {cat.name === 'All' ? 'All tools' : cat.name} <span className="chip-count">{cat.count}</span>
            </button>
          ))}
        </div>

        {activeCat !== 'All' && filterValues.subcategories.length > 0 && (
          <div className="subcategory-bar">
            <span className="subcategory-label">Subcategories</span>
            <button className={'chip small' + (filters.sub === 'all' ? ' active' : '')} onClick={() => setFilter('sub', 'all')}>All</button>
            {filterValues.subcategories.map((sub) => (
              <button key={sub} className={'chip small' + (filters.sub === sub ? ' active' : '')} onClick={() => setFilter('sub', sub)}>{sub}</button>
            ))}
          </div>
        )}

        <div className="directory-toolbar">
          <div>
            <strong>{filtered.length}</strong> {filtered.length === 1 ? 'tool' : 'tools'} in this view
            {hasQuery && <button className="link-btn clear-search" onClick={clearFilters}>Clear “{searchTerm}”</button>}
          </div>
          <div className="directory-actions">
            <button className={'btn-ghost btn-small' + (filtersOpen ? ' active' : '')} onClick={() => setFiltersOpen((open) => !open)}>
              Advanced filters{advancedCount ? ' · ' + advancedCount : ''}
            </button>
            <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tools">
              <option value="popular">Sort: Most popular</option>
              <option value="new">Sort: Recently added</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="rating">Highest rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {filtersOpen && (
          <div className="filter-panel">
            <div className="filter-panel-head">
              <div><strong>Narrow the directory</strong><small>Price, crop, livestock, region, language, device and offline access.</small></div>
              <button className="link-btn" onClick={() => setFilters((prev) => Object.fromEntries(Object.keys(prev).map((key) => [key, 'all'])))}>Reset filters</button>
            </div>
            <div className="filter-grid">
              {selects.map(([key, label, options]) => (
                <label key={key}>{label}
                  <select value={filters[key] || 'all'} onChange={(e) => setFilter(key, e.target.value)}>
                    <option value="all">All</option>
                    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}

        {(advancedCount > 0 || hasQuery) && (
          <div className="active-filters">
            {hasQuery && <button className="filter-pill" onClick={clearFilters}>Search: {searchTerm} ×</button>}
            {Object.entries(filters).filter(([, value]) => value && value !== 'all').map(([key, value]) => (
              <button key={key} className="filter-pill" onClick={() => setFilter(key, 'all')}>
                {key === 'offline'
                  ? 'Offline: ' + (OFFLINE_VALUE[value] || value)
                  : (FILTER_LABELS[key] || key) + ': ' + value} ×
              </button>
            ))}
            <button className="link-btn" onClick={clearFilters}>Clear all</button>
          </div>
        )}

        <div className="product-grid">
          {filtered.length ? filtered.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)
            : (
              <div className="empty-directory panel">
                <strong>No tools match that combination.</strong>
                <p>Try another crop, region or price band — or clear the filters to see the full directory.</p>
                <button className="btn-primary btn-small" onClick={clearFilters}>Show all tools</button>
              </div>
            )}
        </div>
      </section>
  );
}
