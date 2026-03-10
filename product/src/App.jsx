import { useEffect, useMemo, useState } from 'react'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      if (!res.ok) throw new Error('Failed to load categories')
      setCategories(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  const fetchProducts = async (opts) => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams()
    if (opts.search) params.set('q', opts.search)
    if (opts.category) params.set('category', opts.category)

    try {
      const res = await fetch(`/api/products?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to load products')
      setProducts(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const fetchProductById = async (id) => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/products/${id}`)
      if (!res.ok) throw new Error('Product not found')
      setSelectedProduct(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    fetchProducts({ search: '', category: '' })
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()
    setSelectedProduct(null)
    fetchProducts({ search: searchTerm, category })
  }

  const handleCategorySelect = (nextCategory) => {
    setCategory(nextCategory)
    setSelectedProduct(null)
    fetchProducts({ search: searchTerm, category: nextCategory })
  }

  const handleClear = () => {
    setSearchTerm('')
    setCategory('')
    setSelectedProduct(null)
    fetchProducts({ search: '', category: '' })
  }

  const hasResults = products.length > 0

  const categoryOptions = useMemo(() => {
    return ['All', ...categories].map((cat) => ({
      value: cat === 'All' ? '' : cat,
      label: cat,
    }))
  }, [categories])

  const activeFilters = useMemo(() => {
    return [
      searchTerm.trim()
        ? {
            key: 'search',
            label: `Search: ${searchTerm.trim()}`,
            onRemove: () => {
              setSearchTerm('')
              setSelectedProduct(null)
              fetchProducts({ search: '', category })
            },
          }
        : null,
      category
        ? {
            key: 'category',
            label: `Category: ${category}`,
            onRemove: () => handleCategorySelect(''),
          }
        : null,
    ].filter(Boolean)
  }, [category, searchTerm])

  return (
    <div className="app">
      <header className="header">
        <h1>Product Search</h1>
        <p>Find products by name or category and view details.</p>
      </header>

      <section className="search">
        <form onSubmit={handleSearch} className="search-form">
          <div className="field">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
            />
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => handleCategorySelect(e.target.value)}
            >
              {categoryOptions.map((opt) => (
                <option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="actions">
            <button type="submit">Apply filters</button>
            <button type="button" className="secondary" onClick={handleClear}>
              Clear
            </button>
          </div>
        </form>
      </section>

      <section className="category-filters">
        <div className="filter-heading">
          <h2>Browse by category</h2>
          <span>
            {products.length} product{products.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="chip-list">
          {categoryOptions.map((opt) => (
            <button
              key={opt.value || 'all-chip'}
              type="button"
              className={`chip ${category === opt.value ? 'chip-active' : ''}`}
              onClick={() => handleCategorySelect(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {activeFilters.length > 0 && (
        <section className="active-filters">
          <span>Active filters</span>
          <div className="chip-list">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className="chip chip-removable"
                onClick={filter.onRemove}
              >
                {filter.label} x
              </button>
            ))}
          </div>
        </section>
      )}

      {error && <div className="error">{error}</div>}

      {loading && <div className="status">Loading...</div>}

      {!selectedProduct && !loading && (
        <section className="results">
          {!hasResults ? (
            <div className="status"></div>
          ) : (
            <ul className="product-list">
              {products.map((product) => (
                <li key={product.id} className="product-item">
                  <div className="product-info">
                    <div className="product-name">{product.name}</div>
                    <div className="product-meta">
                      <span>{product.category}</span>
                      <span className="price">Rs. {product.price}</span>
                    </div>
                  </div>
                  <button
                    className="details-trigger"
                    onClick={() => fetchProductById(product.id)}
                  >
                    View details
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {selectedProduct && (
        <section className="details">
          <button className="back" onClick={() => setSelectedProduct(null)}>
            Back to results
          </button>
          <h2>{selectedProduct.name}</h2>
          <div className="detail-row">
            <span className="label">Category</span>
            <span>{selectedProduct.category}</span>
          </div>
          <div className="detail-row">
            <span className="label">Price</span>
            <span>Rs. {selectedProduct.price}</span>
          </div>
        </section>
      )}
    </div>
  )
}

export default App
