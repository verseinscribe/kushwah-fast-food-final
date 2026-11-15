import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock3, Flame, Leaf, RefreshCw, Search, Sparkles, Utensils } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { getMenuItems } from '../services/menuService';
import { FoodItem } from '../types';
import './PublicMenu.css';

const categoryIcon = (name: string) =>
  CATEGORIES.find((category) => category.name === name)?.icon ?? '🍽️';

const formatPrice = (price: number) =>
  Number.isInteger(price) ? String(price) : price.toFixed(2);

export const PublicMenu: React.FC = () => {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const menuItems = await getMenuItems();
      setItems((menuItems as FoodItem[]).filter((item) => item.available));
    } catch (error) {
      console.error('Unable to load the public menu:', error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Digital Menu | Kushwah Fast Food';
    void loadItems();
  }, [loadItems]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.category).filter(Boolean)))],
    [items],
  );

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items
      .filter((item) => activeCategory === 'All' || item.category === activeCategory)
      .filter((item) => !vegOnly || item.isVeg)
      .filter((item) => {
        if (!term) return true;
        return item.name.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term);
      })
      .sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)));
  }, [items, activeCategory, search, vegOnly]);

  return (
    <div className="qr-menu">
      <div className="qr-menu__wrap">
        <header className="qr-menu__header">
          <div className="qr-menu__brand">
            <div className="qr-menu__brand-icon" aria-hidden="true"><Utensils size={21} strokeWidth={2.2} /></div>
            <div>
              <div className="qr-menu__brand-name">KUSHWAH <span>FAST FOOD</span></div>
              <div className="qr-menu__brand-tagline">GOOD FOOD. GOOD MOOD.</div>
            </div>
          </div>
          <div className="qr-menu__view-badge"><span className="qr-menu__view-dot" />VIEW-ONLY MENU</div>
        </header>

        <main>
          <section className="qr-menu__hero">
            <div className="qr-menu__hero-copy">
              <div className="qr-menu__eyebrow"><Sparkles size={13} /> THE KFF MENU</div>
              <h1>Good food.<br /><span>Great moments.</span></h1>
              <p>Take a look around. Discover your favourites, explore every category, and find something delicious.</p>
              <div className="qr-menu__hero-note"><span /> Browse the menu at your own pace</div>
            </div>
            <div className="qr-menu__hero-art" aria-hidden="true">
              <div className="qr-menu__orbit qr-menu__orbit--one" />
              <div className="qr-menu__orbit qr-menu__orbit--two" />
              <div className="qr-menu__hero-monogram">K<span>FF</span></div>
              <div className="qr-menu__hero-sticker"><span>MADE</span><strong>FRESH</strong><span>WITH LOVE</span></div>
              <div className="qr-menu__hero-spark qr-menu__hero-spark--one">✦</div>
              <div className="qr-menu__hero-spark qr-menu__hero-spark--two">✧</div>
            </div>
            <div className="qr-menu__hero-footer">
              <span>FRESHLY PREPARED</span><i /> <span>FULL OF FLAVOUR</span><i /> <span>MADE FOR YOU</span>
            </div>
          </section>

          <section className="qr-menu__menu-section" aria-labelledby="qr-menu-heading">
            <div className="qr-menu__section-heading">
              <div>
                <div className="qr-menu__eyebrow qr-menu__eyebrow--light">FIND YOUR FAVOURITE</div>
                <h2 id="qr-menu-heading">Explore the menu<span>.</span></h2>
                <p>Fresh picks, familiar favourites, and something for every craving.</p>
              </div>
              <div className="qr-menu__item-count">{items.length} <span>MENU ITEMS</span></div>
            </div>

            <div className="qr-menu__toolbar">
              <label className="qr-menu__search">
                <Search size={18} aria-hidden="true" />
                <span className="qr-menu__sr-only">Search the menu</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pizza, burger, Maggi..." type="search" />
                {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
              </label>
              <button className={"qr-menu__veg-filter" + (vegOnly ? " is-active" : "")} type="button" aria-pressed={vegOnly} onClick={() => setVegOnly((value) => !value)}>
                <Leaf size={15} /> Pure veg
              </button>
            </div>

            <nav className="qr-menu__categories" aria-label="Menu categories">
              {categories.map((category) => (
                <button
                  className={"qr-menu__category" + (activeCategory === category ? " is-active" : "")}
                  type="button"
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category !== 'All' && <span>{categoryIcon(category)}</span>}
                  {category}
                  <small>{category === 'All' ? items.length : items.filter((item) => item.category === category).length}</small>
                </button>
              ))}
            </nav>

            <div className="qr-menu__results-line">
              <span>{activeCategory === 'All' ? 'OUR SELECTION' : activeCategory.toUpperCase()}</span>
              <span>{filteredItems.length} {filteredItems.length === 1 ? 'ITEM' : 'ITEMS'}</span>
            </div>

            {loading ? (
              <div className="qr-menu__grid" aria-label="Loading menu">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="qr-menu__skeleton" key={index}>
                    <div className="qr-menu__skeleton-image" />
                    <div className="qr-menu__skeleton-line" />
                    <div className="qr-menu__skeleton-line qr-menu__skeleton-line--short" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="qr-menu__empty">
                <div className="qr-menu__empty-icon"><RefreshCw size={24} /></div>
                <h3>Menu couldn’t load</h3>
                <p>Please check your connection and try again.</p>
                <button type="button" onClick={() => void loadItems()}>Try again <RefreshCw size={14} /></button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="qr-menu__empty">
                <div className="qr-menu__empty-icon">⌕</div>
                <h3>No dishes found</h3>
                <p>Try another search or choose a different category.</p>
                <button type="button" onClick={() => { setSearch(''); setActiveCategory('All'); setVegOnly(false); }}>Clear filters</button>
              </div>
            ) : (
              <div className="qr-menu__grid">
                {filteredItems.map((item) => (
                  <article className="qr-menu__card" key={item.id}>
                    <div className="qr-menu__card-image">
                      <div className="qr-menu__image-fallback">{categoryIcon(item.category)}</div>
                      {item.image && <img src={item.image} alt={item.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                      {item.isPopular && <span className="qr-menu__popular"><Flame size={12} /> CUSTOMER FAVOURITE</span>}
                      <span className={"qr-menu__veg-mark" + (!item.isVeg ? " qr-menu__veg-mark--nonveg" : "")} title={item.isVeg ? 'Vegetarian' : 'Non-vegetarian'}><span /></span>
                    </div>
                    <div className="qr-menu__card-body">
                      <div className="qr-menu__card-meta">
                        <span>{item.category}</span>
                        {item.prepTime && <span><Clock3 size={12} /> {item.prepTime}</span>}
                      </div>
                      <h3>{item.name}</h3>
                      <p>{item.description || 'Freshly prepared and full of flavour.'}</p>
                      <div className="qr-menu__card-bottom">
                        <strong>₹{formatPrice(item.price)}</strong>
                        {item.spiceLevel && item.spiceLevel !== 'None' && <span className="qr-menu__spice">{item.spiceLevel === 'Spicy' ? '🌶️' : '✦'} {item.spiceLevel}</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>

        <footer className="qr-menu__footer">
          <div className="qr-menu__footer-mark"><Utensils size={17} /></div>
          <div className="qr-menu__footer-brand">KUSHWAH <span>FAST FOOD</span></div>
          <p>Good food. Good mood. Always.</p>
          <div className="qr-menu__footer-rule" />
          <small>This is a view-only menu. To place an order, please speak with our staff.</small>
          <small className="qr-menu__copyright">© {new Date().getFullYear()} Kushwah Fast Food</small>
        </footer>
      </div>
    </div>
  );
};
