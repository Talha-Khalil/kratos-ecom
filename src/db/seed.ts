import 'dotenv/config'
import bcrypt from 'bcrypt'
import { db } from './index'
import { users, categories, products } from './schema'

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
      { name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices' },
      { name: 'Clothing', slug: 'clothing', description: 'Apparel and accessories' },
      { name: 'Home', slug: 'home', description: 'Home and living' },
      { name: 'Sports', slug: 'sports', description: 'Sports and outdoors' },
    ])
    .returning()
  console.log('✓ Categories seeded')

  await db.insert(products).values([
    // Electronics (5)
    { name: 'Wireless Headphones', description: 'Noise-cancelling Bluetooth headphones', price: '89.99', stock: 50, categoryId: electronics.id },
    { name: 'Smart Watch', description: 'Fitness tracking smartwatch', price: '199.99', stock: 30, categoryId: electronics.id },
    { name: 'USB-C Hub', description: '7-in-1 USB-C hub', price: '39.99', stock: 100, categoryId: electronics.id },
    { name: 'Mechanical Keyboard', description: 'TKL mechanical keyboard', price: '129.99', stock: 25, categoryId: electronics.id },
    { name: 'HD Webcam', description: '1080p USB webcam', price: '59.99', stock: 60, categoryId: electronics.id },
    // Clothing (5)
    { name: 'Running Shoes', description: 'Lightweight running shoes', price: '79.99', stock: 80, categoryId: clothing.id },
    { name: 'Denim Jacket', description: 'Classic denim jacket', price: '64.99', stock: 40, categoryId: clothing.id },
    { name: 'Cotton T-Shirt', description: 'Premium cotton tee', price: '24.99', stock: 200, categoryId: clothing.id },
    { name: 'Slim Chinos', description: 'Stretch slim-fit chinos', price: '49.99', stock: 70, categoryId: clothing.id },
    { name: 'Wool Scarf', description: 'Merino wool scarf', price: '34.99', stock: 55, categoryId: clothing.id },
    // Home (5)
    { name: 'Desk Lamp', description: 'LED desk lamp with USB port', price: '44.99', stock: 45, categoryId: home.id },
    { name: 'Throw Pillow Set', description: 'Set of 2 decorative pillows', price: '29.99', stock: 90, categoryId: home.id },
    { name: 'French Press', description: '34oz borosilicate glass French press', price: '34.99', stock: 65, categoryId: home.id },
    { name: 'Scented Candle', description: 'Soy wax hand-poured candle', price: '19.99', stock: 120, categoryId: home.id },
    { name: 'Wall Clock', description: 'Minimalist silent wall clock', price: '39.99', stock: 35, categoryId: home.id },
    // Sports (5)
    { name: 'Yoga Mat', description: 'Non-slip 6mm yoga mat', price: '29.99', stock: 75, categoryId: sports.id },
    { name: 'Resistance Bands', description: 'Set of 5 resistance bands', price: '19.99', stock: 150, categoryId: sports.id },
    { name: 'Water Bottle', description: '32oz insulated stainless steel bottle', price: '24.99', stock: 100, categoryId: sports.id },
    { name: 'Jump Rope', description: 'Speed jump rope with ball bearings', price: '14.99', stock: 200, categoryId: sports.id },
    { name: 'Foam Roller', description: 'High-density foam roller', price: '34.99', stock: 60, categoryId: sports.id },
  ])
  console.log('✓ Products seeded')

  console.log('Seed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
