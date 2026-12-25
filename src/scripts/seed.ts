import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Batch } from "../modules/batch/batch.model";
import { Crop } from "../modules/crop/crop.model";
import { Order } from "../modules/order/order.model";
import { Payment } from "../modules/payment/payment.model";
import { User } from "../modules/user/user.model";

const SEED_USERS = [
  {
    name: "Farhana Rahman",
    email: "admin@sobujbox.com",
    role: "admin",
    phone: "01711-000101",
    district: "Dhaka",
    address: "House 14, Road 7, Dhanmondi, Dhaka",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80",
  },
  {
    name: "Mizanur Rahman",
    email: "barind@sobujbox.com",
    role: "operator",
    phone: "01712-456789",
    district: "Rajshahi",
    address: "Paba Agro Zone, Rajshahi",
    farmName: "Barind Mango Growers",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  },
  {
    name: "Nasrin Akter",
    email: "dinajpur@sobujbox.com",
    role: "operator",
    phone: "01819-234567",
    district: "Dinajpur",
    address: "Birol Union, Dinajpur",
    farmName: "Kanthal & Lychee Collective",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
  },
  {
    name: "Kamrul Islam",
    email: "sundarbans@sobujbox.com",
    role: "operator",
    phone: "01911-889900",
    district: "Satkhira",
    address: "Shyamnagar, Satkhira",
    farmName: "Sundarban Mouwal Co-op",
    isVerified: false,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
  },
  {
    name: "Tanvir Ahmed",
    email: "buyer@sobujbox.com",
    role: "user",
    phone: "01678-112233",
    district: "Dhaka",
    address: "Flat 4B, Road 11, Banani, Dhaka",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80",
  },
] as const;

const SEED_CROPS = [
  {
    name: "Himsagar Mango",
    category: "Fruit",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&q=80",
    season: "May to July",
    description: "Fiberless, sweet Rajshahi GI mango harvested naturally.",
  },
  {
    name: "Dinajpur Lychee",
    category: "Fruit",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80",
    season: "May to June",
    description: "Juicy Bedana and Bombai lychees hand-picked at dawn.",
  },
  {
    name: "Chinigura Rice",
    category: "Rice & Grain",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80",
    season: "December to February",
    description: "Aromatic small-grain heirloom rice ideal for polao.",
  },
  {
    name: "Sundarbans Honey",
    category: "Honey & Dairy",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80",
    season: "March to May",
    description: "Raw, unfiltered Khalisha flower honey.",
  },
  {
    name: "Padma Hilsa",
    category: "Fish",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80",
    season: "August to October",
    description: "Fresh silver hilsa packed in insulated ice boxes.",
  },
  {
    name: "Bogura Red Potato",
    category: "Vegetable",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&q=80",
    season: "January to March",
    description: "Firm, earthy Lal Pakri potatoes from sandy riverbank soil.",
  },
  {
    name: "Chilli & Turmeric",
    category: "Spice",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80",
    season: "February to April",
    description: "Sun-dried Khagrachhari turmeric and Bogura red chillies.",
  },
  {
    name: "Srimangal Pineapple",
    category: "Fruit",
    image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=800&q=80",
    season: "June to August",
    description: "Sweet Honey Queen pineapples cultivated in Sylhet slopes.",
  },
] as const;

async function runSeed() {
  await connectDB();
  console.log("Connected to MongoDB. Seeding SobujBox data...");

  for (const u of SEED_USERS) {
    await User.findOneAndUpdate({ email: u.email }, { $setOnInsert: u }, { upsert: true });
  }

  const cropMap = new Map<string, mongoose.Types.ObjectId>();
  for (const c of SEED_CROPS) {
    const doc = await Crop.findOneAndUpdate(
      { name: c.name },
      { $setOnInsert: { ...c, isActive: true } },
      { upsert: true, new: true }
    );
    cropMap.set(c.name, doc._id);
  }

  const seedBatches = [
    {
      crop: "Himsagar Mango",
      title: "Rajshahi Himsagar Mango, Early Orchard Pick",
      district: "Rajshahi",
      harvestDate: new Date("2027-06-05"),
      totalKg: 2000,
      availableKg: 640,
      pricePerKg: 120,
      minOrderKg: 5,
      deliveryCharge: 120,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Chinigura Rice",
      title: "Dinajpur Aromatic Chinigura Rice, New Harvest",
      district: "Dinajpur",
      harvestDate: new Date("2027-01-22"),
      totalKg: 1500,
      availableKg: 480,
      pricePerKg: 145,
      minOrderKg: 5,
      deliveryCharge: 100,
      status: "open",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
    {
      crop: "Sundarbans Honey",
      title: "Raw Khalisha Flower Honey, Spring Extraction",
      district: "Satkhira",
      harvestDate: new Date("2027-04-12"),
      totalKg: 300,
      availableKg: 95,
      pricePerKg: 850,
      minOrderKg: 1,
      deliveryCharge: 90,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Bogura Red Potato",
      title: "Bogura Lal Pakri Red Potato, Riverbank Plot",
      district: "Bogura",
      harvestDate: new Date("2027-02-08"),
      totalKg: 3000,
      availableKg: 1850,
      pricePerKg: 48,
      minOrderKg: 10,
      deliveryCharge: 110,
      status: "open",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
    {
      crop: "Chilli & Turmeric",
      title: "Khagrachhari Hill Turmeric & Dry Chilli Lot",
      district: "Khagrachhari",
      harvestDate: new Date("2027-03-18"),
      totalKg: 400,
      availableKg: 210,
      pricePerKg: 320,
      minOrderKg: 2,
      deliveryCharge: 80,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Srimangal Pineapple",
      title: "Srimangal Honey Queen Pineapple, Terrace Farm",
      district: "Moulvibazar",
      harvestDate: new Date("2027-06-28"),
      totalKg: 1200,
      availableKg: 720,
      pricePerKg: 75,
      minOrderKg: 5,
      deliveryCharge: 120,
      status: "open",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
    {
      crop: "Dinajpur Lychee",
      title: "Bedana Lychee Reserve Lot (Sold Out)",
      district: "Dinajpur",
      harvestDate: new Date("2027-05-24"),
      totalKg: 600,
      availableKg: 0,
      pricePerKg: 280,
      minOrderKg: 3,
      deliveryCharge: 130,
      status: "open",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
    {
      crop: "Padma Hilsa",
      title: "Chandpur Padma River Hilsa, Ice-Packed",
      district: "Chandpur",
      harvestDate: new Date("2027-09-10"),
      totalKg: 500,
      availableKg: 180,
      pricePerKg: 1450,
      minOrderKg: 2,
      deliveryCharge: 180,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Himsagar Mango",
      title: "Chapainawabganj Langra Mango, Mid-Season",
      district: "Chapainawabganj",
      harvestDate: new Date("2027-06-18"),
      totalKg: 1600,
      availableKg: 900,
      pricePerKg: 110,
      minOrderKg: 5,
      deliveryCharge: 120,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Chinigura Rice",
      title: "Sherpur Tulshimala Rice, Festive Batch",
      district: "Sherpur",
      harvestDate: new Date("2026-12-01"),
      totalKg: 900,
      availableKg: 0,
      pricePerKg: 135,
      minOrderKg: 5,
      deliveryCharge: 100,
      status: "dispatched",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
    {
      crop: "Bogura Red Potato",
      title: "Munshiganj Early Potato, Completed Run",
      district: "Munshiganj",
      harvestDate: new Date("2026-11-15"),
      totalKg: 1000,
      availableKg: 0,
      pricePerKg: 42,
      minOrderKg: 10,
      deliveryCharge: 90,
      status: "delivered",
      operatorName: "Mizanur Rahman",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Dinajpur Lychee",
      title: "Ishwardi Early Lychee (Storm Cancelled)",
      district: "Pabna",
      harvestDate: new Date("2026-11-28"),
      totalKg: 400,
      availableKg: 260,
      pricePerKg: 240,
      minOrderKg: 3,
      deliveryCharge: 120,
      status: "cancelled",
      operatorName: "Nasrin Akter",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
  ] as const;

  const batchMap = new Map<string, { _id: mongoose.Types.ObjectId; image: string; cropName: string }>();
  for (const b of seedBatches) {
    const cropMeta = SEED_CROPS.find((c) => c.name === b.crop)!;
    const doc = await Batch.findOneAndUpdate(
      { title: b.title },
      {
        $setOnInsert: {
          cropId: cropMap.get(b.crop),
          cropName: cropMeta.name,
          category: cropMeta.category,
          title: b.title,
          description: `${cropMeta.description} Sourced directly from ${b.farmName} in ${b.district}.`,
          image: cropMeta.image,
          district: b.district,
          harvestDate: b.harvestDate,
          totalKg: b.totalKg,
          availableKg: b.availableKg,
          pricePerKg: b.pricePerKg,
          minOrderKg: b.minOrderKg,
          deliveryCharge: b.deliveryCharge,
          status: b.status,
          operatorName: b.operatorName,
          operatorEmail: b.operatorEmail,
          farmName: b.farmName,
        },
      },
      { upsert: true, new: true }
    );
    batchMap.set(b.title, { _id: doc._id, image: doc.image, cropName: doc.cropName });
  }

  const seedOrders = [
    {
      tranId: "SBX-SEED-1001",
      batchTitle: "Rajshahi Himsagar Mango, Early Orchard Pick",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
      quantityKg: 10,
      pricePerKg: 120,
      deliveryCharge: 120,
      totalAmount: 1320,
      status: "confirmed",
      paymentStatus: "paid",
      cardType: "bKash",
      harvestDate: new Date("2027-06-05"),
    },
    {
      tranId: "SBX-SEED-1002",
      batchTitle: "Sherpur Tulshimala Rice, Festive Batch",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
      quantityKg: 15,
      pricePerKg: 135,
      deliveryCharge: 100,
      totalAmount: 2125,
      status: "dispatched",
      paymentStatus: "paid",
      cardType: "VISA",
      harvestDate: new Date("2026-12-01"),
    },
    {
      tranId: "SBX-SEED-1003",
      batchTitle: "Munshiganj Early Potato, Completed Run",
      operatorEmail: "barind@sobujbox.com",
      farmName: "Barind Mango Growers",
      quantityKg: 20,
      pricePerKg: 42,
      deliveryCharge: 90,
      totalAmount: 930,
      status: "delivered",
      paymentStatus: "paid",
      cardType: "Nagad",
      harvestDate: new Date("2026-11-15"),
      rating: 5,
      reviewComment: "Clean sorting and super fresh red potatoes straight from the farm!",
      reviewedAt: new Date("2026-11-18"),
    },
    {
      tranId: "SBX-SEED-1004",
      batchTitle: "Ishwardi Early Lychee (Storm Cancelled)",
      operatorEmail: "dinajpur@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
      quantityKg: 5,
      pricePerKg: 240,
      deliveryCharge: 120,
      totalAmount: 1320,
      status: "cancelled",
      paymentStatus: "refund_pending",
      cardType: "bKash",
      harvestDate: new Date("2026-11-28"),
    },
  ];

  for (const o of seedOrders) {
    const batchMeta = batchMap.get(o.batchTitle)!;
    const orderDoc = await Order.findOneAndUpdate(
      { tranId: o.tranId },
      {
        $setOnInsert: {
          batchId: batchMeta._id,
          batchTitle: o.batchTitle,
          cropName: batchMeta.cropName,
          image: batchMeta.image,
          harvestDate: o.harvestDate,
          operatorEmail: o.operatorEmail,
          farmName: o.farmName,
          buyerName: "Tanvir Ahmed",
          buyerEmail: "buyer@sobujbox.com",
          buyerPhone: "01678-112233",
          deliveryAddress: "Flat 4B, Road 11, Banani",
          deliveryDistrict: "Dhaka",
          quantityKg: o.quantityKg,
          pricePerKg: o.pricePerKg,
          deliveryCharge: o.deliveryCharge,
          totalAmount: o.totalAmount,
          status: o.status,
          paymentStatus: o.paymentStatus,
          tranId: o.tranId,
          ...(o.rating
            ? { rating: o.rating, reviewComment: o.reviewComment, reviewedAt: o.reviewedAt }
            : {}),
        },
      },
      { upsert: true, new: true }
    );

    const existingPay = await Payment.findOne({ tranId: o.tranId });
    if (!existingPay) {
      await Payment.create({
        orderId: orderDoc._id,
        batchId: batchMeta._id,
        tranId: o.tranId,
        valId: `VAL-${o.tranId}`,
        amount: o.totalAmount,
        currency: "BDT",
        status: "VALID",
        cardType: o.cardType,
        buyerEmail: "buyer@sobujbox.com",
        operatorEmail: o.operatorEmail,
        cropName: batchMeta.cropName,
      });
    }
  }

  console.log("Seed complete: 5 users, 8 crops, 12 batches, 4 orders & payments.");
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
