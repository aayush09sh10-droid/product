import express from "express"
import cors from "cors"

const app = express()
const port = process.env.PORT || 4000

const products = [
  { id: 1, name: "Laptop", category: "Electronics", price: 60000 },
  { id: 2, name: "Headphones", category: "Electronics", price: 2000 },
  { id: 3, name: "T-shirt", category: "Clothing", price: 800 },
  { id: 4, name: "Shoes", category: "Clothing", price: 2500 },
  { id: 5, name: "Coffee Mug", category: "Home", price: 300 }
]

app.use(cors())

app.get('/api/products', (req, res) => {
  const { q = '', category } = req.query
  const query = String(q).trim().toLowerCase()
  const categoryFilter = category ? String(category).trim().toLowerCase() : ''

  const filtered = products.filter((product) => {
    const matchesQuery = query === '' || product.name.toLowerCase().includes(query)
    const matchesCategory =
      categoryFilter === '' || product.category.toLowerCase() === categoryFilter

    return matchesQuery && matchesCategory
  })

  res.json(filtered)
})

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id)
  const product = products.find((p) => p.id === id)
  if (!product) {
    return res.status(404).json({ error: 'Product not found' })
  }
  res.json(product)
})

app.get('/api/categories', (_req, res) => {
  const categories = Array.from(new Set(products.map((p) => p.category)))
  res.json(categories)
})

app.listen(port, () => {
  console.log(`API server listening at http://localhost:${port}`)
})