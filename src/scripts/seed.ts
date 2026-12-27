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
    name: "Farhana Akter",
    email: "farhana@sobujbox.com",
    password: "Farhana123!",
    role: "operator",
    phone: "01733-445566",
    district: "Chandpur",
    address: "Boro Station Ghat, Chandpur",
    farmName: "Padma Fish & River Hub",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
  },
  {
    name: "Rafiqul Islam",
    email: "rafiqul@sobujbox.com",
    password: "Rafiqul123!",
    role: "operator",
    phone: "01844-556677",
    district: "Khagrachhari",
    address: "Matiranga Road, Khagrachhari",
    farmName: "Hill Spice & Valley Farm",
    isVerified: true,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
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
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Lychee_fruits_and_seed.jpg/960px-Lychee_fruits_and_seed.jpg",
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
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Runny_hunny.jpg/960px-Runny_hunny.jpg",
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
    name: "Diamond Potato",
    category: "Vegetable",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&q=80",
    season: "January to March",
    description: "Firm, earthy Lal Pakri potatoes from sandy riverbank soil.",
  },
  {
    name: "Chilli & Turmeric",
    category: "Spice",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80",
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

  // ALL batches belong strictly to verified operator accounts with simple, clear titles.
  const seedBatches = [
    {
      crop: "Himsagar Mango",
      title: "Rajshahi Himsagar Mango",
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
      title: "Dinajpur Chinigura Rice",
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
      title: "Sundarban Raw Honey",
      district: "Satkhira",
      harvestDate: new Date("2027-04-12"),
      totalKg: 300,
      availableKg: 95,
      pricePerKg: 850,
      minOrderKg: 1,
      deliveryCharge: 90,
      status: "open",
      operatorName: "Farhana Akter",
      operatorEmail: "farhana@sobujbox.com",
      farmName: "Padma Fish & River Hub",
    },
    {
      crop: "Diamond Potato",
      title: "Bogura Red Potato",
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
      title: "Hill Turmeric & Chilli",
      district: "Khagrachhari",
      harvestDate: new Date("2027-03-18"),
      totalKg: 400,
      availableKg: 210,
      pricePerKg: 320,
      minOrderKg: 2,
      deliveryCharge: 80,
      status: "open",
      operatorName: "Rafiqul Islam",
      operatorEmail: "rafiqul@sobujbox.com",
      farmName: "Hill Spice & Valley Farm",
    },
    {
      crop: "Srimangal Pineapple",
      title: "Srimangal Pineapple",
      district: "Moulvibazar",
      harvestDate: new Date("2027-06-28"),
      totalKg: 1200,
      availableKg: 720,
      pricePerKg: 75,
      minOrderKg: 5,
      deliveryCharge: 120,
      status: "open",
      operatorName: "Rafiqul Islam",
      operatorEmail: "rafiqul@sobujbox.com",
      farmName: "Hill Spice & Valley Farm",
    },
    {
      crop: "Dinajpur Lychee",
      title: "Dinajpur Bedana Lychee",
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
      title: "Chandpur Padma Hilsa",
      district: "Chandpur",
      harvestDate: new Date("2027-09-10"),
      totalKg: 500,
      availableKg: 180,
      pricePerKg: 1450,
      minOrderKg: 2,
      deliveryCharge: 180,
      status: "open",
      operatorName: "Farhana Akter",
      operatorEmail: "farhana@sobujbox.com",
      farmName: "Padma Fish & River Hub",
    },
    {
      crop: "Himsagar Mango",
      title: "Chapai Langra Mango",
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
      title: "Naogaon Miniket Rice",
      district: "Naogaon",
      harvestDate: new Date("2027-01-18"),
      totalKg: 2000,
      availableKg: 1150,
      pricePerKg: 78,
      minOrderKg: 10,
      deliveryCharge: 100,
      status: "open",
      operatorName: "Mizanur Rahman",
      operatorEmail: "mizanur@sobujbox.com",
      farmName: "Barind Mango Growers",
    },
    {
      crop: "Srimangal Pineapple",
      title: "Sylhet Fresh Pineapple",
      district: "Sylhet",
      harvestDate: new Date("2027-07-04"),
      totalKg: 900,
      availableKg: 540,
      pricePerKg: 70,
      minOrderKg: 5,
      deliveryCharge: 120,
      status: "open",
      operatorName: "Rafiqul Islam",
      operatorEmail: "rafiqul@sobujbox.com",
      farmName: "Hill Spice & Valley Farm",
    },
    {
      crop: "Padma Hilsa",
      title: "Chandpur Winter Hilsa",
      district: "Chandpur",
      harvestDate: new Date("2027-01-13"),
      totalKg: 400,
      availableKg: 210,
      pricePerKg: 1380,
      minOrderKg: 2,
      deliveryCharge: 180,
      status: "open",
      operatorName: "Farhana Akter",
      operatorEmail: "farhana@sobujbox.com",
      farmName: "Padma Fish & River Hub",
    },
    {
      crop: "Chinigura Rice",
      title: "Sherpur Tulshimala Rice",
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
      crop: "Diamond Potato",
      title: "Munshiganj Diamond Potato",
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
      title: "Ishwardi Early Lychee",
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

  // Remove old long/fancy batch titles not in the new simple list so no duplicates remain.
  const keepTitles = seedBatches.map((b) => b.title);
  await Batch.deleteMany({ title: { $nin: keepTitles } });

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
      tranId: "SBX-1796124810234-A4F91C",
      batchTitle: "Rajshahi Himsagar Mango",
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
      tranId: "SBX-1796298451720-7B2E6D",
      batchTitle: "Sherpur Tulshimala Rice",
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
      tranId: "SBX-1796471920518-C93A1E",
      batchTitle: "Munshiganj Diamond Potato",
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
      tranId: "SBX-1796645389104-5D8F2A",
      batchTitle: "Ishwardi Early Lychee",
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

  console.log("Seed complete: 8 BetterAuth users (1 admin, 4 verified + 1 pending operators, 2 buyers), 8 crops, 15 batches, 4 orders & payments.");
  await mongoose.disconnect();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
