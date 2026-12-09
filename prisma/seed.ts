import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding CampusSwap database...")

  // Clean existing tables in dependency order so seeding is repeatable
  await prisma.notification.deleteMany()
  await prisma.favorite.deleteMany()
  await prisma.enquiry.deleteMany()
  await prisma.listingImage.deleteMany()
  await prisma.listing.deleteMany()
  await prisma.user.deleteMany()

  // All demo accounts share the same easy-to-remember test password
  const passwordHash = await bcrypt.hash("password123", 10)

  // 1. Create 5 student users
  const rohan = await prisma.user.create({
    data: {
      name: "Rohan Sharma",
      email: "rohan@campus.edu",
      passwordHash,
      bio: "Final-year CS student clearing out textbooks and desk gear before graduation.",
      phone: "+91 98765 43210",
      contactPreference: "in-app only",
    },
  })

  const ananya = await prisma.user.create({
    data: {
      name: "Ananya Patel",
      email: "ananya@campus.edu",
      passwordHash,
      bio: "Mechanical engineering junior. Happy to meet near the main library or engineering block.",
      phone: "+91 98111 22334",
      contactPreference: "email",
    },
  })

  const vikram = await prisma.user.create({
    data: {
      name: "Vikram Rao",
      email: "vikram@campus.edu",
      passwordHash,
      bio: "Economics major and hostel rep. Always open to fair offers and book swaps!",
      phone: "+91 99223 34455",
      contactPreference: "phone",
    },
  })

  const priya = await prisma.user.create({
    data: {
      name: "Priya Nair",
      email: "priya@campus.edu",
      passwordHash,
      bio: "Product design student sharing art supplies, notes, and dorm essentials.",
      phone: "+91 97654 32109",
      contactPreference: "in-app only",
    },
  })

  const kabir = await prisma.user.create({
    data: {
      name: "Kabir Mehta",
      email: "kabir@campus.edu",
      passwordHash,
      bio: "Second-year ECE student trading gadgets, lab kits, and study accessories.",
      phone: "+91 96543 21098",
      contactPreference: "email",
    },
  })

  console.log("Created 5 student users")

  // 2. Create 20 diverse listings across categories, conditions, types, and statuses
  const seedListings = [
    {
      title: "Introduction to Algorithms (CLRS) 4th Edition",
      description:
        "Standard algorithms textbook for CS201 and interview prep. Clean pages with minimal pencil notes in chapters 1 and 2.",
      price: 650,
      category: "Books",
      condition: "Good",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: rohan.id,
      images: ["/uploads/product-clrs-book.jpg", "/uploads/seed-books-2.svg"],
    },
    {
      title: "Operating System Concepts (Silberschatz) 10th Ed",
      description:
        "Great reference for OS exams and lab viva. Spine is intact and no torn pages.",
      price: 480,
      category: "Books",
      condition: "Like New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: kabir.id,
      images: ["/uploads/product-os-book.svg"],
    },
    {
      title: "Principles of Microeconomics & Macroeconomics Set",
      description:
        "Looking to exchange both Mankiw books for Data Structures or Discrete Math textbooks.",
      price: null,
      category: "Books",
      condition: "Fair",
      type: "Exchange",
      status: "Available",
      isActive: true,
      sellerId: vikram.id,
      images: ["/uploads/product-economics-books.jpg", "/uploads/seed-books-2.svg"],
    },
    {
      title: "Previous 5-Year Solved Question Papers (Sem 1–4)",
      description:
        "Bound copy of handwritten formula sheets and mid-sem/end-sem papers. Free for any first- or second-year student.",
      price: null,
      category: "Books",
      condition: "Good",
      type: "Free",
      status: "Available",
      isActive: true,
      sellerId: priya.id,
      images: ["/uploads/product-exam-notes.jpg"],
    },
    {
      title: "Scientific Calculator Casio fx-991EX ClassWiz",
      description:
        "Exam-approved calculator with crisp solar display and hard slide-on cover. Used for two semesters.",
      price: 900,
      category: "Electronics",
      condition: "Like New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: rohan.id,
      images: ["/uploads/product-calculator-1.jpg", "/uploads/product-calculator-2.jpg"],
    },
    {
      title: "Rechargeable LED Desk Lamp (3 Color Modes)",
      description:
        "Touch-control study lamp with warm, daylight, and cool white brightness levels. Battery lasts 6 hours.",
      price: 420,
      category: "Electronics",
      condition: "Good",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: vikram.id,
      images: ["/uploads/product-desk-lamp.jpg"],
    },
    {
      title: "Arduino Uno R3 Starter Kit + Breadboard & Jumpers",
      description:
        "Unused electronics lab kit including Uno board, USB cable, 400-pin breadboard, resistors, and LEDs.",
      price: 850,
      category: "Electronics",
      condition: "New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: kabir.id,
      images: ["/uploads/product-arduino-kit.jpg", "/uploads/seed-electronics-2.svg"],
    },
    {
      title: "USB-C to HDMI + 3x USB-A Multiport Hub",
      description:
        "Works smoothly with MacBook and Windows laptops for project presentations. Happy to trade for a laptop sleeve.",
      price: null,
      category: "Electronics",
      condition: "Like New",
      type: "Exchange",
      status: "Available",
      isActive: true,
      sellerId: kabir.id,
      images: ["/uploads/product-usbc-hub.jpg"],
    },
    {
      title: "Logitech M235 Wireless Mouse with USB Receiver",
      description:
        "Smooth tracking optical mouse with fresh AA battery. Already handed off to a hostel neighbor.",
      price: 450,
      category: "Electronics",
      condition: "Like New",
      type: "For Sale",
      status: "Sold",
      isActive: true,
      sellerId: ananya.id,
      images: ["/uploads/product-wireless-mouse.svg"],
    },
    {
      title: "Ergonomic Mesh Study Chair with Lumbar Support",
      description:
        "Breathable back mesh with working height adjustment and smooth wheels. Moving out of dorm next week.",
      price: 1400,
      category: "Furniture",
      condition: "Good",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: ananya.id,
      images: ["/uploads/product-study-chair.jpg", "/uploads/seed-furniture-2.svg"],
    },
    {
      title: "Foldable Wooden Bed Study Table with Cup Holder",
      description:
        "Lightweight laptop bed desk that folds flat under the bed. Very handy for late-night coding.",
      price: 380,
      category: "Furniture",
      condition: "Like New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: priya.id,
      images: ["/uploads/product-bed-table.jpg"],
    },
    {
      title: "3-Tier Wooden Bedside Utility Rack",
      description:
        "Compact dorm shelf that fits neatly between bed and desk for snacks, notebooks, and water bottles.",
      price: 300,
      category: "Furniture",
      condition: "Fair",
      type: "For Sale",
      status: "Reserved",
      isActive: true,
      sellerId: rohan.id,
      images: ["/uploads/product-bedside-rack.jpg"],
    },
    {
      title: "Plastic Laundry Basket & Storage Crate (Set of 2)",
      description:
        "Clean ventilated laundry hamper plus under-bed crate. Free for anyone moving into the dorms.",
      price: null,
      category: "Furniture",
      condition: "Good",
      type: "Free",
      status: "Available",
      isActive: true,
      sellerId: vikram.id,
      images: ["/uploads/product-laundry-basket.jpg"],
    },
    {
      title: "Engineering Drawing Drafting Kit (Mini Drafter + T-Scale)",
      description:
        "Complete first-year engineering graphics kit in a sturdy carry tube. Used for one semester only.",
      price: 350,
      category: "Stationery",
      condition: "Like New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: ananya.id,
      images: ["/uploads/product-drafting-kit.svg", "/uploads/seed-stationery-2.svg"],
    },
    {
      title: "A3 Sketchbook Pad + Fine-Liner Pen Set (Brand New)",
      description:
        "Sealed 160gsm A3 drawing pad with 6 waterproof fineliners. Bought an extra pack by mistake.",
      price: 280,
      category: "Stationery",
      condition: "New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: priya.id,
      images: ["/uploads/product-sketchbook-pens.svg"],
    },
    {
      title: "Set of 8 Hardbound Spiral Grid Notebooks",
      description:
        "Unused A4 graph/grid notebooks. Looking to swap for sticky notes, highlighters, or a metal ruler.",
      price: null,
      category: "Stationery",
      condition: "New",
      type: "Exchange",
      status: "Available",
      isActive: true,
      sellerId: kabir.id,
      images: ["/uploads/product-spiral-notebooks.svg"],
    },
    {
      title: "A4 Document Folder & Plastic Sheet Protectors",
      description:
        "Two zip folders with 25 clear sheet protectors left over from internship interviews. Free pickup!",
      price: null,
      category: "Stationery",
      condition: "Good",
      type: "Free",
      status: "Available",
      isActive: true,
      sellerId: rohan.id,
      images: ["/uploads/product-document-folder.svg"],
    },
    {
      title: "Pigeon 1.5L Stainless Steel Electric Kettle",
      description:
        "Fast boiling kettle with auto shut-off. Essential for hostel tea, coffee, and instant noodles.",
      price: 550,
      category: "Other",
      condition: "Like New",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: priya.id,
      images: ["/uploads/product-electric-kettle.jpg", "/uploads/seed-other-2.svg"],
    },
    {
      title: "Campus Bicycle Combination Lock + Bell",
      description:
        "Heavy-duty 4-digit resettable cable lock with handlebar mount. Kept my cycle safe for two years.",
      price: 220,
      category: "Other",
      condition: "Good",
      type: "For Sale",
      status: "Available",
      isActive: true,
      sellerId: vikram.id,
      images: ["/uploads/product-bike-lock.svg"],
    },
    {
      title: "25L Water-Resistant Campus Backpack",
      description:
        "Padded 15-inch laptop compartment and side bottle pockets. Currently paused while traveling.",
      price: 600,
      category: "Other",
      condition: "Fair",
      type: "For Sale",
      status: "Available",
      isActive: false, // Deactivated example for dashboard testing
      sellerId: rohan.id,
      images: ["/uploads/product-campus-backpack.svg"],
    },
  ]

  const createdListings = []
  for (const item of seedListings) {
    const created = await prisma.listing.create({
      data: {
        title: item.title,
        description: item.description,
        price: item.price,
        category: item.category,
        condition: item.condition,
        type: item.type,
        status: item.status,
        isActive: item.isActive,
        sellerId: item.sellerId,
        images: {
          create: item.images.map((url, idx) => ({
            url,
            order: idx,
          })),
        },
      },
    })
    createdListings.push(created)
  }

  console.log(`Created ${createdListings.length} sample listings`)

  const clrs = createdListings[0]
  const calculator = createdListings[4]
  const chair = createdListings[9]
  const arduino = createdListings[6]

  // 3. Create sample enquiries & offers
  await prisma.enquiry.create({
    data: {
      message:
        "Hey Rohan! Is the CLRS textbook still available? Can we meet near Central Library tomorrow at 4 PM?",
      offerPrice: 600,
      status: "Pending",
      listingId: clrs.id,
      buyerId: ananya.id,
    },
  })

  await prisma.enquiry.create({
    data: {
      message:
        "Hi Ananya! Would you accept ₹1,250 if I pick up the study chair tonight?",
      offerPrice: 1250,
      status: "Accepted",
      reply: "Sure Vikram! ₹1,250 works for me. Message me when you're near the library.",
      listingId: chair.id,
      buyerId: vikram.id,
    },
  })

  await prisma.enquiry.create({
    data: {
      message: "Can I trade an external webcam for the Arduino starter kit?",
      offerPrice: null,
      status: "Rejected",
      reply: "Thanks for asking, looking for cash on this one.",
      listingId: arduino.id,
      buyerId: priya.id,
    },
  })

  console.log("Created sample enquiries")

  // 4. Create sample favorites (including savedTitle fallback)
  await prisma.favorite.create({
    data: {
      userId: vikram.id,
      listingId: clrs.id,
      savedTitle: clrs.title,
    },
  })

  await prisma.favorite.create({
    data: {
      userId: priya.id,
      listingId: calculator.id,
      savedTitle: calculator.title,
    },
  })

  await prisma.favorite.create({
    data: {
      userId: kabir.id,
      listingId: chair.id,
      savedTitle: chair.title,
    },
  })

  console.log("Created sample favorites")

  // 5. Create sample notifications
  await prisma.notification.create({
    data: {
      userId: rohan.id,
      text: "Ananya Patel sent an enquiry on Introduction to Algorithms (CLRS) 4th Edition",
      link: "/dashboard?tab=received",
      read: false,
    },
  })

  await prisma.notification.create({
    data: {
      userId: vikram.id,
      text: "Ananya Patel accepted your offer on Ergonomic Mesh Study Chair",
      link: `/listings/${chair.id}`,
      read: false,
    },
  })

  console.log("Created sample notifications")
  console.log("Seed finished! All 5 demo student accounts use password: password123")
}

main()
  .catch((e) => {
    console.error("Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
