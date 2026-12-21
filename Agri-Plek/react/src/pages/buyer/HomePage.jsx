import React, { useState } from 'react';
import ProductCard, { CategoryTile, RankRow } from '../../components/ProductCard.jsx';
import heroFarmer from '../../assets/hero-farmer.jpg';
import maizeField from '../../assets/maize-field.jpg';
import machinery from '../../assets/machinery.jpg';
import secondFarmer from '../../assets/hero-farmer2.jpg';

export default function HomePage({
  active, tagline1, tagline2, marketConfig, go, liveProducts,
  cardProps, categoryList, categoryTiles, featuredTools, recentTools, popularTools,
  chooseCategory, currency, openProduct, guest, onSignIn, onSignUp, onSearch, onProblem,
  recentlyViewed = [], onAssistant
}) {
  const [term, setTerm] = useState('');
  const averageRating = liveProducts.length
    ? (liveProducts.reduce((sum, p) => sum + (Number(p.rating) || 0), 0) / liveProducts.length).toFixed(1)
    : '—';
  const regionCount = new Set(liveProducts.flatMap((p) => p.regions || [])).size;

  function submitSearch(e) {
    e.preventDefault();
    if (term.trim()) onSearch(term.trim());
  }

  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="hero">
          <div className="hero-photo">
            <div className="frame"><img src={heroFarmer} alt="Farmer working in a maize field" /></div>
            <div className="caption">Photo: Emmanuel Ssekaggo / Wikimedia Commons · CC BY-SA 4.0 — a farmer in his maize garden.</div>
          </div>
          <div className="hero-copy">
            <span className="kicker">The digital farm</span>
            <h2>{tagline1}{tagline2 && <><br /><span>{tagline2}</span></>}</h2>
            <p>{marketConfig.blurb}</p>
            <form className="hero-search" onSubmit={submitSearch} role="search">
              <input
                type="search" value={term} onChange={(e) => setTerm(e.target.value)}
                placeholder="Search a tool, crop or describe a problem…" aria-label="Search the marketplace"
              />
              <button type="submit" className="btn-primary">Search</button>
            </form>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => go('tools')}>Explore the directory</button>
              <button className="btn-ghost" onClick={() => onProblem ? onProblem(term.trim()) : go('problem')}>Describe a problem</button>
              <button className="btn-ghost" onClick={() => go('categories')}>Browse categories</button>
            </div>
          </div>
        </div>

        {guest && (
          <div className="guest-banner">
            <div>
              <strong>Reading as a guest</strong>
              <span>Explore every tool, category and approved review. Sign in to save, buy, review or list a tool.</span>
            </div>
            <div className="guest-banner-actions">
              <button className="btn-small btn-primary" onClick={onSignIn}>Sign in</button>
              <button className="btn-small btn-ghost" onClick={onSignUp}>Create an account</button>
            </div>
          </div>
        )}

        <div className="discovery-launch">
          <button className="launch-card problem" onClick={() => go('problem')}>
            <span className="launch-kicker">Problem desk</span>
            <strong>Start with what is going wrong</strong>
            <p>Describe yellow leaves, a water leak or a missing buyer in plain words.</p>
            <em>Find tools for the problem →</em>
          </button>
          <button className="launch-card finder" onClick={() => go('finder')}>
            <span className="launch-kicker">Guided match</span>
            <strong>Answer six quick questions</strong>
            <p>Farm type, crops, livestock, problem, internet and budget.</p>
            <em>Open the Tool Finder →</em>
          </button>
          <button className="launch-card recommend" onClick={() => go('recommend')}>
            <span className="launch-kicker">For your farm</span>
            <strong>Personal, crop and location picks</strong>
            <p>Recommendations scored from real listing metadata, not guesses.</p>
            <em>See tools for your farm →</em>
          </button>
          <button className="launch-card assistant" onClick={() => onAssistant ? onAssistant() : go('assistant')}>
            <span className="launch-kicker">AI Tool Assistant</span>
            <strong>Ask in everyday language</strong>
            <p>Describe the problem in English, Afrikaans, isiZulu or Sesotho and get explainable tool matches.</p>
            <em>Ask the assistant →</em>
          </button>
        </div>

        <div className="stats-strip">
          <div><strong>{liveProducts.length}</strong><small>Vetted tools</small></div>
          <div><strong>{categoryList.length}</strong><small>Categories</small></div>
          <div><strong>{regionCount}</strong><small>Regions served</small></div>
          <div><strong>{averageRating}★</strong><small>Average rating</small></div>
        </div>

        <div className="section-head">
          <div><h2>Featured tools</h2><p>Editorially selected and promoted listings</p></div>
          <a href="#" onClick={(e) => { e.preventDefault(); go('tools'); }}>Full directory →</a>
        </div>
        <div className="product-grid">
          {featuredTools.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
        </div>

        {recentlyViewed.length > 0 && (
          <>
            <div className="section-head">
              <div><h2>Recently viewed</h2><p>Pick up where you left off · passports stay on this device</p></div>
              <a href="#" onClick={(e) => { e.preventDefault(); go('recent'); }}>See all →</a>
            </div>
            <div className="product-grid">
              {recentlyViewed.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
            </div>
          </>
        )}

        <div className="section-head">
          <div><h2>Browse by category</h2><p>Crop, livestock, water, money, machinery and more</p></div>
          <a href="#" onClick={(e) => { e.preventDefault(); go('categories'); }}>All categories →</a>
        </div>
        <div className="cat-grid">
          {categoryTiles.map((c) => <CategoryTile key={c.name} c={c} onClick={chooseCategory} />)}
        </div>

        <div className="section-head">
          <div><h2>Recently added</h2><p>The latest approved tools in the directory</p></div>
          <a href="#" onClick={(e) => { e.preventDefault(); go('charts'); }}>See what is new →</a>
        </div>
        <div className="product-grid">
          {recentTools.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
        </div>

        <hr className="rule-heavy" />

        <div className="section-head">
          <div><h2>Popular now</h2><p>Ranked by real views, saves, carts and completed orders on this device</p></div>
          <a href="#" onClick={(e) => { e.preventDefault(); go('charts'); }}>Top tools →</a>
        </div>
        <div className="rank-list">{popularTools.slice(0, 5).map((p, i) => <RankRow key={p.id} p={p} i={i} currency={currency} onOpen={openProduct} />)}</div>

        <div className="section-head"><div><h2>From the field desk</h2><p>Editorial notes for the season</p></div></div>
        <div className="story-grid">
          <article className="story">
            <div className="story-photo"><img src={maizeField} alt="Harvesting maize" loading="lazy" decoding="async" /></div>
            <span className="kicker">Field test</span><h3>The probe that reads three depths</h3>
            <p>A season with RootSense Pro.</p>
            <div className="caption">Photo: Munu-Muti / Wikimedia Commons · CC BY-SA 4.0</div>
          </article>
          <article className="story">
            <div className="story-photo"><img src={machinery} alt="Combine harvester in a field" loading="lazy" decoding="async" /></div>
            <span className="kicker">Buyer's guide</span><h3>Old iron, new brains</h3>
            <p>Which digital retrofits are worth it.</p>
            <div className="caption">Photo: Gerry Lewis / Wikimedia Commons · CC BY-SA 2.0</div>
          </article>
          <article className="story">
            <div className="story-photo"><img src={secondFarmer} alt="Maize farming" loading="lazy" decoding="async" /></div>
            <span className="kicker">Weather</span><h3>Reading the sky, then the app</h3>
            <p>Local knowledge meets forecasts.</p>
            <div className="caption">Photo: Kuza Kilimo / Wikimedia Commons · CC BY-SA 4.0</div>
          </article>
        </div>

        <div className="home-cta panel">
          <div>
            <span className="kicker">For providers</span>
            <h3>Put your tool in front of working farms.</h3>
            <p>List a product, add screenshots and access links, and reach buyers by crop, region and problem.</p>
          </div>
          <button className="btn-primary" onClick={() => go('sell')}>List your tool</button>
        </div>
      </section>
  );
}
