import { categoryNames } from '../../categoryOptions';
import { getProductCategory } from '../../utils/productUtils';
import { CategoryVisual } from './CategoryVisual';
import type { Product } from '../../services/api';

interface CategoryScrollerProps {
  products: Product[];
  onSelectCategory: (category: string) => void;
}

export const CategoryScroller: React.FC<CategoryScrollerProps> = ({
  products,
  onSelectCategory
}) => {
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>Shop by Category</h2>
        <p style={{ margin: '8px 0 0', color: '#aaa' }}>
          Choose a category to explore its products.
        </p>
      </div>

      <div className="home-category-scroller" aria-label="Shop categories">
        {categoryNames.map((category) => {
          const categoryProducts = products.filter(
            (product) => getProductCategory(product) === category
          );

          return (
            <article key={category} className="home-category-slide">
              <button
                type="button"
                onClick={() => onSelectCategory(category)}
                className="home-category-card"
              >
                <CategoryVisual category={category} />
                <div className="home-category-card-copy">
                  <span className="home-category-index">
                    {String(categoryNames.indexOf(category) + 1).padStart(2, '0')} /{' '}
                    {String(categoryNames.length).padStart(2, '0')}
                  </span>
                  <h3 style={{ margin: '5px 0 0' }}>{category}</h3>
                  <p style={{ margin: '7px 0 0', color: '#9ca3af', fontSize: '13px' }}>
                    {categoryProducts.length} product
                    {categoryProducts.length === 1 ? '' : 's'} available
                  </p>
                  <span className="home-category-cta">
                    Explore category <span aria-hidden="true">→</span>
                  </span>
                </div>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryScroller;
