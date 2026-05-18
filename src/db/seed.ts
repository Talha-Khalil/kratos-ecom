import 'dotenv/config'
import bcrypt from 'bcrypt'
import { db } from './index'
import { users, categories, products } from './schema'

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&q=80`

async function seed() {
  console.log('Seeding database...')

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash('Admin123!', 12),
    bcrypt.hash('User123!', 12),
  ])

  await db.insert(users).values([
    { email: 'admin@spikestore.com', passwordHash: adminHash, name: 'Admin', role: 'admin' },
    { email: 'user@spikestore.com', passwordHash: userHash, name: 'Test User', role: 'user' },
  ])
  console.log('✓ Users seeded')

  const [electronics, clothing, home, sports] = await db
    .insert(categories)
    .values([
      { name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices', imageUrl: unsplash('1518770660439-4636190af475') },
      { name: 'Clothing', slug: 'clothing', description: 'Apparel and accessories', imageUrl: unsplash('1523381210434-271e8be1f52b') },
      { name: 'Home', slug: 'home', description: 'Home and living', imageUrl: unsplash('1484101403633-562f891dc89a') },
      { name: 'Sports', slug: 'sports', description: 'Sports and outdoors', imageUrl: unsplash('1517836357463-d25dfeac3438') },
    ])
    .returning()
  console.log('✓ Categories seeded')

  await db.insert(products).values([
    // Electronics (5)
    {
      name: 'Wireless Headphones',
      description: 'Noise-cancelling Bluetooth headphones',
      price: '89.99', stock: 50, categoryId: electronics.id,
      imageUrl: unsplash('1505740420928-5e560c06d30e'),
    },
    {
      name: 'Smart Watch',
      description: 'Fitness tracking smartwatch',
      price: '199.99', stock: 30, categoryId: electronics.id,
      imageUrl: unsplash('1523275335684-37898b6baf30'),
    },
    {
      name: 'USB-C Hub',
      description: '7-in-1 USB-C hub',
      price: '39.99', stock: 100, categoryId: electronics.id,
      imageUrl: unsplash('1618384887929-16ec33fab9ef'),
    },
    {
      name: 'Mechanical Keyboard',
      description: 'TKL mechanical keyboard',
      price: '129.99', stock: 25, categoryId: electronics.id,
      imageUrl: unsplash('1587829741301-dc798b83add3'),
    },
    {
      name: 'HD Webcam',
      description: '1080p USB webcam',
      price: '59.99', stock: 60, categoryId: electronics.id,
      imageUrl: unsplash('1516035069371-29a1b244cc32'),
    },

    // Clothing (5)
    {
      name: 'Running Shoes',
      description: 'Lightweight running shoes',
      price: '79.99', stock: 80, categoryId: clothing.id,
      imageUrl: unsplash('1542291026-7eec264c27ff'),
    },
    {
      name: 'Denim Jacket',
      description: 'Classic denim jacket',
      price: '64.99', stock: 40, categoryId: clothing.id,
      imageUrl: unsplash('1495105787522-5334e3ffa0ef'),
    },
    {
      name: 'Cotton T-Shirt',
      description: 'Premium cotton tee',
      price: '24.99', stock: 200, categoryId: clothing.id,
      imageUrl: unsplash('1521572163474-6864f9cf17ab'),
    },
    {
      name: 'Slim Chinos',
      description: 'Stretch slim-fit chinos',
      price: '49.99', stock: 70, categoryId: clothing.id,
      imageUrl: unsplash('1624378439575-d8705ad7ae80'),
    },
    {
      name: 'Wool Scarf',
      description: 'Merino wool scarf',
      price: '34.99', stock: 55, categoryId: clothing.id,
      imageUrl: unsplash('1576871337622-98d48d1cf531'),
    },

    // Home (5)
    {
      name: 'Desk Lamp',
      description: 'LED desk lamp with USB port',
      price: '44.99', stock: 45, categoryId: home.id,
      imageUrl: unsplash('1507473885765-e6ed057f782c'),
    },
    {
      name: 'Throw Pillow Set',
      description: 'Set of 2 decorative pillows',
      price: '29.99', stock: 90, categoryId: home.id,
      imageUrl: unsplash('1579656381226-5fc0f0100c3b'),
    },
    {
      name: 'French Press',
      description: '34oz borosilicate glass French press',
      price: '34.99', stock: 65, categoryId: home.id,
      imageUrl: unsplash('1510591509098-f4fdc6d0ff04'),
    },
    {
      name: 'Scented Candle',
      description: 'Soy wax hand-poured candle',
      price: '19.99', stock: 120, categoryId: home.id,
      imageUrl: unsplash('1603905423780-de0a1c88e28d'),
    },
    {
      name: 'Wall Clock',
      description: 'Minimalist silent wall clock',
      price: '39.99', stock: 35, categoryId: home.id,
      imageUrl: unsplash('1563861826100-9cb868fdbe1c'),
    },

    // Sports (5)
    {
      name: 'Yoga Mat',
      description: 'Non-slip 6mm yoga mat',
      price: '29.99', stock: 75, categoryId: sports.id,
      imageUrl: unsplash('1601925228080-51abe3d2f7ee'),
    },
    {
      name: 'Resistance Bands',
      description: 'Set of 5 resistance bands',
      price: '19.99', stock: 150, categoryId: sports.id,
      imageUrl: unsplash('1598289431512-b97b0917affc'),
    },
    {
      name: 'Water Bottle',
      description: '32oz insulated stainless steel bottle',
      price: '24.99', stock: 100, categoryId: sports.id,
      imageUrl: unsplash('1602143407151-7111542de6e8'),
    },
    {
      name: 'Jump Rope',
      description: 'Speed jump rope with ball bearings',
      price: '14.99', stock: 200, categoryId: sports.id,
      imageUrl: unsplash('1434596922112-19c563067271'),
    },
    {
      name: 'Foam Roller',
      description: 'High-density foam roller',
      price: '34.99', stock: 60, categoryId: sports.id,
      imageUrl: unsplash('1571019613454-1cb2f99b2d8b'),
    },
  ])
  console.log('✓ Products seeded')

  console.log('Seed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
