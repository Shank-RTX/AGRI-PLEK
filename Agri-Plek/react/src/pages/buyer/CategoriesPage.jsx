import React from 'react';
import { CategoryTile } from '../../components/ProductCard.jsx';

export default function CategoriesPage({ active, categoryList, chooseCategory, chooseSubcategory }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head">
          <h1>Categories and subcategories</h1>
          <p>Twelve sections of the directory · choose a specialist classification to narrow the field</p>
        </div>

        <div className="cat-grid">
          {categoryList.map((c) => <CategoryTile key={c.name} c={c} onClick={chooseCategory} />)}
        </div>

        <div className="section-head"><div><h2>Browse by subcategory</h2><p>More specific agricultural classifications</p></div></div>
        <div className="category-sections">
          {categoryList.map((c) => (
            <article className="panel category-section" key={c.name}>
              <button className="category-section-head" onClick={() => chooseCategory(c.name)}>
                <span className="category-emoji">{c.emoji}</span>
                <span>
                  <strong>{c.name}</strong>
                  <small>{c.count} {c.count === 1 ? 'tool' : 'tools'} · view all →</small>
                </span>
              </button>
              <div className="subcat-list">
                {(c.subcategories || []).map((sub) => (
                  <button key={sub} onClick={() => chooseSubcategory(c.name, sub)}>{sub}</button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
  );
}
