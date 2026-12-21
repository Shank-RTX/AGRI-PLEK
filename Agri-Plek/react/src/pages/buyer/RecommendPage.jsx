import React, { useMemo, useState } from 'react';
import RecommendationCard from '../../components/RecommendationCard.jsx';
import {
  DEVICE_OPTIONS, LIVESTOCK_OPTIONS, PROBLEM_TOPICS, cropChoices,
  regionForLocation, recommendTools, toolsForRegion, uniqueSorted
} from '../../marketplace.js';
import { languageLabel } from '../../phase8.js';

const REGIONS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Global'];

function hasProfile(criteria) {
  return !!criteria && (
    criteria.farmType || (criteria.crops || []).length || (criteria.livestock || []).length
    || (criteria.interests || []).length
  );
}

export default function RecommendPage({
  active, liveProducts, cardProps, productStats, account, prefs, profileCriteria,
  onOpenFinder, onSignIn, onQuickFilter, recentlyViewed = [], savedIds = [], libraryIds = [], referrals = []
}) {
  const crops = useMemo(() => cropChoices(liveProducts), [liveProducts]);
  const languages = useMemo(() => uniqueSorted(liveProducts.flatMap((p) => p.languages || [])), [liveProducts]);
  const languagePreference = prefs?.language || account?.settings?.language;
  const preferredLanguage = account && languagePreference ? languageLabel(languagePreference) : 'any';
  const [language, setLanguage] = useState(preferredLanguage || 'any');
  const [crop, setCrop] = useState(profileCriteria?.crops?.[0] || crops[0] || 'Maize');
  const [livestock, setLivestock] = useState(profileCriteria?.livestock?.[0] || 'Cattle');
  const [region, setRegion] = useState(profileCriteria?.region && profileCriteria.region !== 'any' ? profileCriteria.region : 'Africa');
  const [locationText, setLocationText] = useState(profileCriteria?.location || '');

  const profileReady = hasProfile(profileCriteria);
  const personal = useMemo(
    () => profileReady ? recommendTools(liveProducts, profileCriteria, { limit: 5, stats: productStats }) : [],
    [liveProducts, profileCriteria, profileReady, productStats]
  );

  const cropMatches = useMemo(
    () => recommendTools(
      liveProducts.filter((p) => {
        const cropsList = p.crops || [];
        return cropsList.includes(crop) || cropsList.includes('Any crop') || cropsList.includes('Mixed farm');
      }),
      { crops: [crop], language, region: profileCriteria?.region || 'any', interests: profileCriteria?.interests || [] },
      { limit: 4, stats: productStats }
    ),
    [liveProducts, crop, language, profileCriteria, productStats]
  );

  const livestockMatches = useMemo(
    () => recommendTools(
      liveProducts.filter((p) => {
        const animals = p.livestock || [];
        return animals.includes(livestock) || animals.includes('Mixed livestock');
      }),
      { livestock: [livestock], language, region: profileCriteria?.region || 'any' },
      { limit: 4, stats: productStats }
    ),
    [liveProducts, livestock, language, profileCriteria, productStats]
  );

  const mappedRegion = regionForLocation(locationText);
  const effectiveRegion = mappedRegion || region;
  const locationMatches = useMemo(
    () => toolsForRegion(
      liveProducts.filter((p) => {
        const regions = p.regions || [];
        return regions.includes(effectiveRegion) || regions.includes('Global');
      }),
      effectiveRegion,
      { language },
      4
    ),
    [liveProducts, effectiveRegion, language]
  );

  const activity = useMemo(() => {
    const seen = new Set([...recentlyViewed.map((p) => p.id), ...savedIds, ...libraryIds]);
    const viewed = recentlyViewed.map((p) => p.id);
    const categories = [...new Set(recentlyViewed.map((p) => p.cat).filter(Boolean))];
    const problems = [...new Set(recentlyViewed.flatMap((p) => p.problems || []))].slice(0, 3);
    const matches = recommendTools(
      liveProducts.filter((p) => !seen.has(p.id)),
      { interests: categories, problems, crops: profileCriteria?.crops || [], livestock: profileCriteria?.livestock || [] },
      { limit: 4, stats: productStats }
    );
    return { categories, matches, viewed };
  }, [liveProducts, recentlyViewed, savedIds, libraryIds, profileCriteria, productStats]);

  const personalReasons = [];
  if (profileCriteria?.farmType) personalReasons.push(profileCriteria.farmType);
  if (profileCriteria?.crops?.length) personalReasons.push('growing ' + profileCriteria.crops.join(', '));
  if (profileCriteria?.livestock?.length) personalReasons.push('keeping ' + profileCriteria.livestock.join(', ').toLowerCase());
  if (profileCriteria?.location) personalReasons.push('near ' + profileCriteria.location);

  return (
    <section className={'view recommend-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Tools for your farm</h1>
        <p>Personal, crop, livestock and location discovery · all driven by listing metadata</p>
      </div>

      <div className="recommend-toolbar panel">
        <div>
          <strong>Language preference</strong>
          <small>Filters the crop, livestock and location lists below.</small>
        </div>
        <div className="finder-chips">
          <button className={'chip small' + (language === 'any' ? ' active' : '')} onClick={() => setLanguage('any')}>Any language</button>
          {languages.map((entry) => (
            <button key={entry} className={'chip small' + (language === entry ? ' active' : '')} onClick={() => setLanguage(entry)}>{entry}</button>
          ))}
        </div>
      </div>

      <div className="section-head">
        <div><h2>Picked for you</h2><p>{profileReady ? 'Because of your farm profile and preferences' : 'Sign in and complete a farmer profile for personal matches'}</p></div>
        <button className="link-btn" onClick={() => onOpenFinder('')}>Prefer questions? Tool Finder →</button>
      </div>

      {profileReady ? (
        <>
          <div className="recommend-banner">
            <span className="kicker">Your farm</span>
            <strong>{profileCriteria.farmType || 'Farm profile'}</strong>
            <p>{personalReasons.join(' · ') || 'Matched from your saved preferences.'}</p>
            {profileCriteria.interests?.length > 0 && (
              <div className="match-reasons">{profileCriteria.interests.map((interest) => <em key={interest}>{interest}</em>)}</div>
            )}
          </div>
          <div className="match-list">
            {personal.length ? personal.map((match, index) => (
              <RecommendationCard key={match.product.id} match={match} rank={index + 1} {...cardProps} />
            )) : (
              <div className="empty-directory panel"><strong>No personal matches yet.</strong><p>Adjust your profile interests or use the Tool Finder for a wider shortlist.</p></div>
            )}
          </div>
        </>
      ) : (
        <div className="recommend-signin panel">
          <div>
            <strong>{account ? 'Add a little more about your farm' : 'Personal recommendations need an account'}</strong>
            <p>{account
              ? 'Your farmer profile has no crops, livestock or location yet. Add them in your profile, or answer six quick questions in the Tool Finder.'
              : 'Sign in to match tools to your crops, livestock, location and language. Browsing and comparison stay open to guests.'}</p>
          </div>
          <div className="recommend-signin-actions">
            {!account && <button className="btn-primary btn-small" onClick={onSignIn}>Sign in</button>}
            <button className="btn-ghost btn-small" onClick={() => onOpenFinder('')}>Open the Tool Finder</button>
          </div>
        </div>
      )}

      {activity.matches.length > 0 && (
        <>
          <div className="section-head">
            <div>
              <h2>Because of your activity</h2>
              <p>Explainable picks from the tools you viewed, saved or added to your library{activity.categories.length ? ' · ' + activity.categories.join(', ') : ''}</p>
            </div>
          </div>
          <div className="activity-note panel">
            <strong>{activity.viewed.length} recent tool{activity.viewed.length === 1 ? '' : 's'}</strong>
            <p className="muted">These suggestions share a category or problem tag with your recent activity. Sponsored tools remain clearly labelled and do not replace organic picks.</p>
          </div>
          <div className="match-list">
            {activity.matches.map((match, index) => (
              <RecommendationCard key={match.product.id} match={match} rank={index + 1} {...cardProps} />
            ))}
          </div>
        </>
      )}

      <div className="section-head">
        <div><h2>By crop</h2><p>Tools listed for the crop you cultivate</p></div>
      </div>
      <div className="finder-chips crop-picker">
        {crops.map((entry) => (
          <button key={entry} className={'chip small' + (crop === entry ? ' active' : '')} onClick={() => setCrop(entry)}>{entry}</button>
        ))}
      </div>
      <div className="match-list">
        {cropMatches.length ? cropMatches.map((match) => (
          <RecommendationCard key={match.product.id} match={match} {...cardProps} />
        )) : <div className="empty-directory panel"><strong>No tools list {crop}{language !== 'any' ? ' in ' + language : ''}.</strong><p>Try another language or crop.</p></div>}
      </div>

      <div className="section-head">
        <div><h2>By livestock</h2><p>Animal health, records, grazing and hive tools</p></div>
      </div>
      <div className="finder-chips crop-picker">
        {LIVESTOCK_OPTIONS.map((entry) => (
          <button key={entry} className={'chip small' + (livestock === entry ? ' active' : '')} onClick={() => setLivestock(entry)}>{entry}</button>
        ))}
      </div>
      <div className="match-list">
        {livestockMatches.length ? livestockMatches.map((match) => (
          <RecommendationCard key={match.product.id} match={match} {...cardProps} />
        )) : <div className="empty-directory panel"><strong>No livestock tools list {livestock}{language !== 'any' ? ' in ' + language : ''}.</strong><p>Try another type of livestock or clear the language preference.</p></div>}
      </div>

      <div className="section-head">
        <div><h2>Near you</h2><p>Locally relevant listings, with global tools as a fallback</p></div>
      </div>
      <div className="location-picker">
        <div className="finder-chips">
          {REGIONS.map((entry) => (
            <button key={entry} className={'chip small' + (effectiveRegion === entry && !mappedRegion ? ' active' : '')} onClick={() => { setRegion(entry); setLocationText(''); }}>{entry}</button>
          ))}
        </div>
        <label className="location-input">Or type a town and country
          <input value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="Free State, South Africa" />
        </label>
        <small className="muted">
          {mappedRegion ? 'Recognised region: ' + mappedRegion : 'Showing tools listed for ' + effectiveRegion + ' and Global.'}
        </small>
      </div>
      <div className="match-list">
        {locationMatches.length ? locationMatches.map((match) => (
          <RecommendationCard key={match.product.id} match={match} {...cardProps} />
        )) : <div className="empty-directory panel"><strong>No tools list {effectiveRegion} yet.</strong><p>Global tools still appear in the main directory.</p></div>}
      </div>

      <div className="section-head">
        <div><h2>Quick constraints</h2><p>Jump into the directory with an offline, device or budget filter applied</p></div>
      </div>
      <div className="quick-constraints">
        <button className="quick-constraint" onClick={() => onQuickFilter({ offline: 'full' })}>
          <strong>Works fully offline</strong><span>Field tools that keep working without a signal</span>
        </button>
        <button className="quick-constraint" onClick={() => onQuickFilter({ device: 'Feature phone' })}>
          <strong>Feature phone friendly</strong><span>Tools that list SMS or basic-phone access</span>
        </button>
        <button className="quick-constraint" onClick={() => onQuickFilter({ device: 'Sensor / field hardware' })}>
          <strong>Field hardware</strong><span>Sensors, controllers and connected equipment</span>
        </button>
        <button className="quick-constraint" onClick={() => onQuickFilter({ price: 'free' })}>
          <strong>Free to use</strong><span>Tools with a zero price or a free starter plan</span>
        </button>
      </div>

      <div className="problem-note panel">
        <strong>Where these suggestions come from</strong>
        <p>Every match is scored from the tool's own record: farming type, crops, livestock, problem tags, offline support, languages, regions, platforms, price, rating and use on this device. Nothing is invented by a language model.</p>
      </div>
    </section>
  );
}
