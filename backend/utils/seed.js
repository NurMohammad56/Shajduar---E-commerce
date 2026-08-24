require("dotenv").config();
const mongoose = require("mongoose");
const slugify = require("slugify");
const connectDB = require("../config/db");

const Category = require("../models/Category");
const Attribute = require("../models/Attribute");
const Product = require("../models/Product");
const User = require("../models/User");
const Setting = require("../models/Setting");

const CATEGORIES = [
  { name_en: "Earrings", name_bn: "কানের দুল", status: "active" },
  { name_en: "Necklaces", name_bn: "হার", status: "active" },
  { name_en: "Rings", name_bn: "আংটি", status: "active" },
  {
    name_en: "Bangles & Bracelets",
    name_bn: "বালা ও ব্রেসলেট",
    status: "active",
  },
  { name_en: "Nose Pins", name_bn: "নাকফুল", status: "active" },
  { name_en: "Anklets", name_bn: "নূপুর", status: "active" },
  { name_en: "Bridal Sets", name_bn: "বিয়ের সেট", status: "active" },
  { name_en: "Bags", name_bn: "ব্যাগ", status: "coming_soon" },
  { name_en: "Beauty", name_bn: "বিউটি", status: "coming_soon" },
];

const MATERIALS = [
  "22K Gold",
  "18K Gold",
  "Gold Plated",
  "Sterling Silver",
  "Kundan & Polki",
  "Freshwater Pearl",
];
const OCCASIONS = [
  "Everyday",
  "Eid Edit",
  "Bridal & Holud",
  "Pohela Boishakh",
  "Gifting",
];

// Sourced from the CATALOG sample data in the Shajduar_dc.html design reference.
const PRODUCTS = [
  {
    name: "Meghla Gold Hoops",
    cat: "Earrings",
    material: "Gold Plated",
    occasion: "Everyday",
    price: 4850,
    was: 0,
    badge: "new",
    purity: "18K gold plated",
    weight: 3.2,
  },
  {
    name: "Nokshi Kundan Choker",
    cat: "Necklaces",
    material: "Kundan & Polki",
    occasion: "Bridal & Holud",
    price: 12900,
    was: 15500,
    badge: "none",
    purity: "Kundan · pearl drop",
    weight: 22,
  },
  {
    name: "Shonali Pearl Drops",
    cat: "Earrings",
    material: "Freshwater Pearl",
    occasion: "Everyday",
    price: 3450,
    was: 0,
    badge: "bestseller",
    purity: "Freshwater pearl",
    weight: 2.8,
  },
  {
    name: "Tanpura Bangle Set",
    cat: "Bangles & Bracelets",
    material: "22K Gold",
    occasion: "Bridal & Holud",
    price: 7200,
    was: 0,
    badge: "limited",
    purity: "22K gold · set of 4",
    weight: 18,
  },
  {
    name: "Antique Jhumka",
    cat: "Earrings",
    material: "Sterling Silver",
    occasion: "Eid Edit",
    price: 2980,
    was: 3400,
    badge: "none",
    purity: "Oxidised silver",
    weight: 4.1,
  },
  {
    name: "Rupa Filigree Ring",
    cat: "Rings",
    material: "Sterling Silver",
    occasion: "Everyday",
    price: 1890,
    was: 0,
    badge: "none",
    purity: "Sterling silver 925",
    weight: 2.1,
  },
  {
    name: "Padma Pendant Chain",
    cat: "Necklaces",
    material: "18K Gold",
    occasion: "Everyday",
    price: 5600,
    was: 0,
    badge: "new",
    purity: "18K gold · 18 inch",
    weight: 6.4,
  },
  {
    name: "Kanak Stud Trio",
    cat: "Earrings",
    material: "Gold Plated",
    occasion: "Gifting",
    price: 2250,
    was: 2900,
    badge: "gift_set",
    purity: "Gold plated · 3 pairs",
    weight: 3.6,
  },
  {
    name: "Bakul Nose Pin",
    cat: "Nose Pins",
    material: "18K Gold",
    occasion: "Everyday",
    price: 1450,
    was: 0,
    badge: "new",
    purity: "18K gold · press fit",
    weight: 0.4,
  },
  {
    name: "Joba Ruby Ring",
    cat: "Rings",
    material: "22K Gold",
    occasion: "Bridal & Holud",
    price: 18400,
    was: 0,
    badge: "none",
    purity: "22K gold · ruby",
    weight: 5.2,
  },
  {
    name: "Shorot Chain Bracelet",
    cat: "Bangles & Bracelets",
    material: "Gold Plated",
    occasion: "Everyday",
    price: 2650,
    was: 3100,
    badge: "none",
    purity: "Gold plated · 7 inch",
    weight: 3.9,
  },
  {
    name: "Tikli Nokshi Set",
    cat: "Bridal Sets",
    material: "Kundan & Polki",
    occasion: "Bridal & Holud",
    price: 26500,
    was: 0,
    badge: "none",
    purity: "Kundan · 5 pieces",
    weight: 34,
  },
];

async function run() {
  await connectDB();
  console.log("[seed] connected, wiping existing catalogue collections...");

  await Promise.all([
    Category.deleteMany({}),
    Attribute.deleteMany({}),
    Product.deleteMany({}),
    Setting.deleteMany({}),
  ]);

  const categoryDocs = await Category.insertMany(
    CATEGORIES.map((c, i) => ({
      ...c,
      slug: slugify(c.name_en, { lower: true, strict: true }),
      sort_order: i,
    })),
  );
  const catBySlugName = Object.fromEntries(
    categoryDocs.map((c) => [c.name_en, c]),
  );

  const materialDocs = await Attribute.insertMany(
    MATERIALS.map((m, i) => ({
      group: "material",
      slug: slugify(m, { lower: true, strict: true }),
      name_en: m,
      name_bn: m,
      sort_order: i,
    })),
  );
  const occasionDocs = await Attribute.insertMany(
    OCCASIONS.map((o, i) => ({
      group: "occasion",
      slug: slugify(o, { lower: true, strict: true }),
      name_en: o,
      name_bn: o,
      sort_order: i,
    })),
  );
  const matBySlugName = Object.fromEntries(
    materialDocs.map((a) => [a.name_en, a]),
  );
  const occBySlugName = Object.fromEntries(
    occasionDocs.map((a) => [a.name_en, a]),
  );

  const productDocs = PRODUCTS.map((p, i) => ({
    sku: `SHJ-${String(i + 1).padStart(4, "0")}`,
    name_en: p.name,
    name_bn: p.name,
    slug: slugify(p.name, { lower: true, strict: true }),
    category: catBySlugName[p.cat]._id,
    attributes: [
      matBySlugName[p.material]?._id,
      occBySlugName[p.occasion]?._id,
    ].filter(Boolean),
    description_en: `${p.name} - handcrafted in our Dhaka atelier. ${p.purity}.`,
    description_bn: `${p.name} - আমাদের ঢাকার স্টুডিওতে তৈরি।`,
    price: p.price,
    compare_at_price: p.was || null,
    making_charge: Math.round(p.price * 0.08),
    gross_weight_g: p.weight,
    purity: p.purity,
    badge: p.badge,
    status: "live",
    variants: [{ size: "", stock_qty: 25 + i }],
    media: [{ url: "https://ibb.co.com/R4sns5Jp", alt: p.name, sort_order: 0 }],
    rating_avg: 4.6 + (i % 4) * 0.1,
    rating_count: 30 + i * 11,
  }));
  await Product.insertMany(productDocs);

  await Setting.insertMany([
    { key: "free_delivery_threshold", value: 3000 },
    { key: "dhaka_fee", value: 60 },
    { key: "outside_fee", value: 120 },
    { key: "cod_fee", value: 50 },
  ]);

  const adminExists = await User.findOne({ phone: "01700000000" });
  if (!adminExists) {
    await User.create({
      name: "Shajduar Admin",
      phone: "01700000000",
      email: "admin@shajduar.com",
      password_hash: "Admin@12345",
      role: "admin",
    });
    console.log(
      "[seed] admin user created - phone 01700000000 / password Admin@12345",
    );
  }

  console.log(
    `[seed] done: ${categoryDocs.length} categories, ${productDocs.length} products`,
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
