import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { getAuth } from "../lib/auth";
import { Batch } from "../modules/batch/batch.model";
import { Crop } from "../modules/crop/crop.model";
import { Order } from "../modules/order/order.model";
import { Payment } from "../modules/payment/payment.model";
import { User } from "../modules/user/user.model";

interface SeedUserInput {
  name: string;
  email: string;
  password: string;
  role: "user" | "operator" | "admin";
  phone: string;
  district: string;
  address: string;
  farmName?: string;
  isVerified: boolean;
  image: string;
}

const SEED_USERS: SeedUserInput[] = [
  {
    name: "Victor Mallick",
    email: "admin@sobujbox.com",
    password: "Admin123!",
    role: "admin",
    phone: "01711-000101",
    district: "Dhaka",
    address: "House 14, Road 7, Dhanmondi, Dhaka",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80",
  },
  {
    name: "Mizanur Rahman",
    email: "mizanur@sobujbox.com",
    password: "Mizanur123!",
    role: "operator",
    phone: "01712-456789",
    district: "Rajshahi",
    address: "Paba Agro Zone, Rajshahi",
    farmName: "Barind Mango Growers",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
  },
  {
    name: "Karim Hasan",
    email: "karim@sobujbox.com",
    password: "Karim123!",
    role: "operator",
    phone: "01819-234567",
    district: "Dinajpur",
    address: "Birol Union, Dinajpur",
    farmName: "Kanthal & Lychee Collective",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&q=80",
  },
  {
    name: "Kamrul Islam",
    email: "kamrul@sobujbox.com",
    password: "Kamrul123!",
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
    email: "tanvir@sobujbox.com",
    password: "Tanvir123!",
    role: "user",
    phone: "01678-112233",
    district: "Dhaka",
    address: "Flat 4B, Road 11, Banani, Dhaka",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80",
  },
  {
    name: "Sadia Islam",
    email: "sadia@sobujbox.com",
    password: "Sadia123!",
    role: "user",
    phone: "01755-998877",
    district: "Dhaka",
    address: "Sector 7, Uttara, Dhaka",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
  },
];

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

async function ensureBetterAuthUser(u: SeedUserInput) {
  const existingUser = await User.findOne({ email: u.email });
  const accountCol = mongoose.connection.collection("account");
  const hasPasswordAccount = existingUser
    ? Boolean(
        await accountCol.findOne({
          userId: existingUser._id,
          providerId: "credential",
        })
      )
    : false;

  if (existingUser && !hasPasswordAccount) {
    await User.deleteOne({ _id: existingUser._id });
  }

  if (!hasPasswordAccount) {
    const auth = (await getAuth()) as unknown as {
      api: {
        signUpEmail: (args: {
          body: {
            name: string;
            email: string;
            password: string;
            phone?: string;
            district?: string;
            address?: string;
            farmName?: string;
            role?: string;
          };
        }) => Promise<unknown>;
      };
    };

    await auth.api.signUpEmail({
      body: {
        name: u.name,
        email: u.email,
        password: u.password,
        phone: u.phone,
        district: u.district,
        address: u.address,
        farmName: u.farmName || "",
        role: u.role === "operator" ? "operator" : "user",
      },
    });
  }

  await User.findOneAndUpdate(
    { email: u.email },
    {
      $set: {
        name: u.name,
        role: u.role,
        phone: u.phone,
        district: u.district,
        address: u.address,
        farmName: u.farmName || "",
        isVerified: u.isVerified,
        image: u.image,
      },
    },
    { returnDocument: "after" }
  );
}

async function runSeed() {
  await connectDB();
  console.log("Connected to MongoDB. Seeding SobujBox data...");

  // Remove legacy placeholder users & their credential records
  const legacyEmails = [
    "buyer@sobujbox.com",
    "barind@sobujbox.com",
    "dinajpur@sobujbox.com",
    "sundarbans@sobujbox.com",
  ];
  const legacyUsers = await User.find({ email: { $in: legacyEmails } });
  if (legacyUsers.length > 0) {
    const ids = legacyUsers.map((u) => u._id);
    await mongoose.connection.collection("account").deleteMany({ userId: { $in: ids } });
    await User.deleteMany({ _id: { $in: ids } });
  }

  for (const u of SEED_USERS) {
    await ensureBetterAuthUser(u);
  }

  const cropMap = new Map<string, mongoose.Types.ObjectId>();
  for (const c of SEED_CROPS) {
    const doc = await Crop.findOneAndUpdate(
      { name: c.name },
      { $setOnInsert: { ...c, isActive: true } },
      { upsert: true, returnDocument: "after" }
    );
    cropMap.set(c.name, doc._id);
  }

  // ALL batches belong strictly to verified operator accounts (no unknown origins).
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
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
      operatorEmail: "mizanur@sobujbox.com",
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
      operatorName: "Karim Hasan",
      operatorEmail: "karim@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
    },
  ] as const;

  const batchMap = new Map<string, { _id: mongoose.Types.ObjectId; image: string; cropName: string }>();
  for (const b of seedBatches) {
    const cropMeta = SEED_CROPS.find((c) => c.name === b.crop)!;
    const doc = await Batch.findOneAndUpdate(
      { title: b.title },
      {
        $set: {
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
      { upsert: true, returnDocument: "after" }
    );
    batchMap.set(b.title, { _id: doc._id, image: doc.image, cropName: doc.cropName });
  }

  const seedOrders = [
    {
      tranId: "SBX-SEED-1001",
      batchTitle: "Rajshahi Himsagar Mango, Early Orchard Pick",
      operatorEmail: "mizanur@sobujbox.com",
      farmName: "Barind Mango Growers",
      buyerName: "Tanvir Ahmed",
      buyerEmail: "tanvir@sobujbox.com",
      buyerPhone: "01678-112233",
      deliveryAddress: "Flat 4B, Road 11, Banani",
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
      operatorEmail: "karim@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
      buyerName: "Tanvir Ahmed",
      buyerEmail: "tanvir@sobujbox.com",
      buyerPhone: "01678-112233",
      deliveryAddress: "Flat 4B, Road 11, Banani",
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
      operatorEmail: "mizanur@sobujbox.com",
      farmName: "Barind Mango Growers",
      buyerName: "Sadia Islam",
      buyerEmail: "sadia@sobujbox.com",
      buyerPhone: "01755-998877",
      deliveryAddress: "Sector 7, Uttara",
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
      operatorEmail: "karim@sobujbox.com",
      farmName: "Kanthal & Lychee Collective",
      buyerName: "Sadia Islam",
      buyerEmail: "sadia@sobujbox.com",
      buyerPhone: "01755-998877",
      deliveryAddress: "Sector 7, Uttara",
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
        $set: {
          batchId: batchMeta._id,
          batchTitle: o.batchTitle,
          cropName: batchMeta.cropName,
          image: batchMeta.image,
          harvestDate: o.harvestDate,
          operatorEmail: o.operatorEmail,
          farmName: o.farmName,
          buyerName: o.buyerName,
          buyerEmail: o.buyerEmail,
          buyerPhone: o.buyerPhone,
          deliveryAddress: o.deliveryAddress,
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
      { upsert: true, returnDocument: "after" }
    );

    await Payment.findOneAndUpdate(
      { tranId: o.tranId },
      {
        $set: {
          orderId: orderDoc._id,
          batchId: batchMeta._id,
          tranId: o.tranId,
          valId: `VAL-${o.tranId}`,
          amount: o.totalAmount,
          currency: "BDT",
          status: "VALID",
          cardType: o.cardType,
          buyerEmail: o.buyerEmail,
          operatorEmail: o.operatorEmail,
          cropName: batchMeta.cropName,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  }

  console.log("Seed complete: 6 BetterAuth users (Victor Mallick admin, Mizanur/Karim/Kamrul operators, Tanvir/Sadia buyers), 8 crops, 12 verified-origin batches, 4 orders & payments.");
  await mongoose.disconnect();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
