const User = require('../models/User');
const Product = require('../models/Product');
const Activity = require('../models/Activity');
const Settings = require('../models/Settings');

const SAMPLE_PRODUCTS = [
  {
    name: 'Industrial Barcode Scanner Pro',
    sku: 'WMS-EL-1001',
    category: 'Electronics',
    description: '2D wireless laser barcode scanner with rugged IP65 drop protection and cradle.',
    price: 14999.0,
    stockQuantity: 42,
    lowStockThreshold: 10,
    supplier: 'Zebra Logistics Tech',
    warehouseLocation: 'Aisle A-01',
  },
  {
    name: 'Thermal Shipping Label Printer ZT411',
    sku: 'WMS-EL-1002',
    category: 'Electronics',
    description: 'High-speed direct thermal and thermal transfer industrial label printer.',
    price: 54500.0,
    stockQuantity: 7,
    lowStockThreshold: 10,
    supplier: 'Zebra Logistics Tech',
    warehouseLocation: 'Aisle A-02',
  },
  {
    name: 'Handheld UHF RFID Reader X9',
    sku: 'WMS-EL-1003',
    category: 'Electronics',
    description: 'Long-range UHF RFID inventory terminal with dual-band Wi-Fi and Android OS.',
    price: 42000.0,
    stockQuantity: 18,
    lowStockThreshold: 8,
    supplier: 'Honeywell Scanning Co.',
    warehouseLocation: 'Aisle A-03',
  },
  {
    name: 'Smart IoT Warehouse Temp Sensor',
    sku: 'WMS-EL-1004',
    category: 'Electronics',
    description: 'Wireless temperature and humidity logger for cold-chain compliance monitoring.',
    price: 6850.0,
    stockQuantity: 0,
    lowStockThreshold: 10,
    supplier: 'Sensitech Corp',
    warehouseLocation: 'Aisle A-05',
  },
  {
    name: 'Corrugated Shipping Boxes 18x14x12',
    sku: 'WMS-PK-2001',
    category: 'Packaging',
    description: 'Double-wall kraft corrugated cartons (bundle of 25) rated for 30 kg edge crush.',
    price: 2450.0,
    stockQuantity: 165,
    lowStockThreshold: 25,
    supplier: 'Uline Packaging Supply',
    warehouseLocation: 'Aisle B-01',
  },
  {
    name: 'Heavy-Duty Stretch Wrap Film 18in',
    sku: 'WMS-PK-2002',
    category: 'Packaging',
    description: '80-gauge clear cast pallet stretch wrap rolls, 1500 ft per roll (4-pack).',
    price: 3890.0,
    stockQuantity: 8,
    lowStockThreshold: 15,
    supplier: 'Uline Packaging Supply',
    warehouseLocation: 'Aisle B-02',
  },
  {
    name: 'Acrylic Carton Sealing Tape (36-Pack)',
    sku: 'WMS-PK-2003',
    category: 'Packaging',
    description: '2-inch wide crystal clear high-tack carton sealing tape rolls.',
    price: 2999.0,
    stockQuantity: 92,
    lowStockThreshold: 20,
    supplier: 'PackRight Industries',
    warehouseLocation: 'Aisle B-04',
  },
  {
    name: 'ANSI Class 2 High-Visibility Vest',
    sku: 'WMS-SF-3001',
    category: 'Safety Gear',
    description: 'Breathable neon lime mesh safety vest with 2-inch reflective silver stripes.',
    price: 650.0,
    stockQuantity: 54,
    lowStockThreshold: 15,
    supplier: '3M Industrial Safety',
    warehouseLocation: 'Aisle C-01',
  },
  {
    name: 'Cut-Resistant Nitrile Work Gloves',
    sku: 'WMS-SF-3002',
    category: 'Safety Gear',
    description: 'ANSI A4 cut-resistant warehouse handling gloves (12-pair box).',
    price: 1850.0,
    stockQuantity: 5,
    lowStockThreshold: 10,
    supplier: '3M Industrial Safety',
    warehouseLocation: 'Aisle C-02',
  },
  {
    name: 'Composite-Toe Warehouse Safety Boots',
    sku: 'WMS-SF-3003',
    category: 'Safety Gear',
    description: 'Slip-resistant EH-rated industrial work boots with cushioned midsole.',
    price: 4950.0,
    stockQuantity: 0,
    lowStockThreshold: 8,
    supplier: 'Timberland PRO Supply',
    warehouseLocation: 'Aisle C-04',
  },
  {
    name: 'Hydraulic Pallet Jack 2500kg',
    sku: 'WMS-HW-4001',
    category: 'Hardware',
    description: 'Heavy-duty manual pallet truck with polyurethane steer and load wheels.',
    price: 28500.0,
    stockQuantity: 11,
    lowStockThreshold: 5,
    supplier: 'Crown Equipment Corp',
    warehouseLocation: 'Dock D-01',
  },
  {
    name: '5-Tier Steel Shelving Unit 72in',
    sku: 'WMS-HW-4002',
    category: 'Hardware',
    description: 'Boltless industrial powder-coated steel rack, 1800 kg total capacity.',
    price: 14200.0,
    stockQuantity: 23,
    lowStockThreshold: 6,
    supplier: 'Global Industrial',
    warehouseLocation: 'Aisle D-03',
  },
  {
    name: 'Standard GMA Hardwood Pallet 48x40',
    sku: 'WMS-LG-5001',
    category: 'Logistics',
    description: 'Heat-treated ISPM-15 compliant 4-way entry wooden warehouse pallets.',
    price: 1450.0,
    stockQuantity: 140,
    lowStockThreshold: 30,
    supplier: 'CHEP Pallet Network',
    warehouseLocation: 'Yard E-01',
  },
  {
    name: 'Passive RFID Asset Tracking Tags (100pk)',
    sku: 'WMS-LG-5002',
    category: 'Logistics',
    description: 'Adhesive UHF Gen2 RFID labels printable for pallet and tote tracking.',
    price: 4200.0,
    stockQuantity: 6,
    lowStockThreshold: 10,
    supplier: 'Avery Dennison RFID',
    warehouseLocation: 'Aisle E-02',
  },
];

/**
 * Seed initial users, settings, products, and activities if database collections are empty.
 */
async function seedIfEmpty({ forceReset = false } = {}) {
  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Activity.deleteMany({}),
      Settings.deleteMany({}),
    ]);
  }

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create([
      {
        name: 'Alex Morgan',
        email: 'admin@wms.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'Priya Nair',
        email: 'manager@wms.com',
        password: 'Manager@123',
        role: 'manager',
      },
    ]);
    console.log('Seeded default warehouse user accounts (admin@wms.com / Admin@123)');
  }

  const settingsCount = await Settings.countDocuments();
  if (settingsCount === 0) {
    await Settings.create({
      warehouseName: 'Apex Central Fulfillment Hub',
      warehouseCode: 'WH-NORTH-01',
      defaultLowStockThreshold: 10,
      currency: 'INR',
      lowStockAlertsEnabled: true,
      autoReorderNotification: true,
      managerEmail: 'admin@wms.com',
    });
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const createdProducts = await Product.insertMany(SAMPLE_PRODUCTS);
    const initialActivities = createdProducts.slice(0, 6).map((p, idx) => ({
      action: idx === 3 ? 'STOCK_DECREASED' : 'CREATED',
      productId: p._id,
      productName: p.name,
      sku: p.sku,
      quantityChange: idx === 3 ? -12 : p.stockQuantity,
      previousStock: idx === 3 ? 12 : 0,
      newStock: p.stockQuantity,
      performedBy: 'Alex Morgan',
      notes: idx === 3 ? 'Dispatched final batch to cold-storage wing' : 'Initial warehouse inventory baseline',
    }));
    await Activity.insertMany(initialActivities);
    console.log(`Seeded ${createdProducts.length} sample warehouse products`);
  }
}

module.exports = { seedIfEmpty, SAMPLE_PRODUCTS };
