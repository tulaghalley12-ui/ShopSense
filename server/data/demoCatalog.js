export const categories = [
  "Staples & Grains",
  "Dairy & Protein",
  "Vegetables & Fruits",
  "Packaged & Instant Foods",
  "Beverages",
  "Household & Personal Care",
  "Stationery"
];

export const photos = {
  "Staples & Grains": "https://images.unsplash.com/photo-1614907634002-65ac4cb74acb?auto=format&fit=crop&w=700&q=80",
  "Dairy & Protein": "https://images.unsplash.com/photo-1556767576-cf0a4a80e5b8?auto=format&fit=crop&w=700&q=80",
  "Vegetables & Fruits": "https://images.unsplash.com/photo-1528733918455-5a59687cedf0?auto=format&fit=crop&w=700&q=80",
  "Packaged & Instant Foods": "https://images.unsplash.com/photo-1624831466206-5b15053baabb?auto=format&fit=crop&w=700&q=80",
  Beverages: "https://images.unsplash.com/photo-1582401656474-b65e06392a03?auto=format&fit=crop&w=700&q=80",
  "Household & Personal Care": "https://images.unsplash.com/photo-1630803054940-db04c06d4a82?auto=format&fit=crop&w=700&q=80",
  Stationery: "https://images.unsplash.com/photo-1556767576-cf0a4a80e5b8?auto=format&fit=crop&w=700&q=80"
};

const rawProducts = [
  ["Royal Raj Bhog Rice", "Royal Raj Bhog", "Staples & Grains", 1050, "50kg", 24],
  ["SK Gold Rice", "SK Gold", "Staples & Grains", 1250, "50kg", 18],
  ["Dubar Rice", "Dubar", "Staples & Grains", 1190, "50kg", 12],
  ["Basmati Rice", "Basmati", "Staples & Grains", 1590, "50kg", 9],
  ["Ranjeet Bhog Rice", "Ranjeet Bhog", "Staples & Grains", 1050, "50kg", 15],
  ["Masoor Dal", "Local Select", "Staples & Grains", 120, "kg", 30],
  ["Maida", "Fresh Mill", "Staples & Grains", 60, "1kg", 44],
  ["Maida", "Fresh Mill", "Staples & Grains", 300, "5kg", 20],
  ["Atta", "Fresh Mill", "Staples & Grains", 60, "1kg", 38],
  ["Atta", "Fresh Mill", "Staples & Grains", 300, "5kg", 23],
  ["Gram Flour", "Fresh Mill", "Staples & Grains", 80, "kg", 22],
  ["Sugar", "Everyday", "Staples & Grains", 50, "kg", 40],
  ["Sugar Cube Packet", "Everyday", "Staples & Grains", 100, "packet", 11],
  ["Safola Salt", "Safola", "Staples & Grains", 50, "kg", 28],
  ["Everyday Salt", "Everyday", "Staples & Grains", 20, "kg", 55],
  ["Amul Cheese", "Amul", "Dairy & Protein", 590, "kg", 14],
  ["Britannia Cheese", "Britannia", "Dairy & Protein", 590, "kg", 12],
  ["GO Cheese", "GO", "Dairy & Protein", 550, "kg", 7],
  ["Local Cheese", "Local Dairy", "Dairy & Protein", 550, "kg", 9],
  ["Amul Butter", "Amul", "Dairy & Protein", 285, "kg", 19],
  ["Local Butter", "Local Dairy", "Dairy & Protein", 650, "kg", 8],
  ["Uttam Paneer Tin", "Uttam", "Dairy & Protein", 265, "tin", 13],
  ["Nestle Milk Powder", "Nestle", "Dairy & Protein", 490, "kg", 16],
  ["Amul Milk Powder", "Amul", "Dairy & Protein", 450, "kg", 15],
  ["Everyday Milk Powder", "Everyday", "Dairy & Protein", 455, "800g", 6],
  ["Amul Taza Milk", "Amul", "Dairy & Protein", 75, "litre", 32],
  ["Nutrilife Toned Milk", "Nutrilife", "Dairy & Protein", 80, "litre", 27],
  ["Egg Tray", "Farm Fresh", "Dairy & Protein", 560, "tray", 8],
  ...[
    "Potatoes|50",
    "Onions|70",
    "Tomatoes|80",
    "Carrots|120",
    "Cabbage|60",
    "Cauliflower|180",
    "Broccoli|180",
    "Beans|160",
    "Ginger|150",
    "Garlic|300",
    "Apples|300",
    "Bananas|120",
    "Watermelon|80",
    "Oranges|300"
  ].map((x, i) => {
    const [name, price] = x.split("|");
    return [name, "Fresh Market", "Vegetables & Fruits", Number(price), "kg", 8 + i];
  }),
  ...[
    "Mimi|5",
    "Wai Wai|10",
    "Maggie|10",
    "Samyang|95",
    "Samyang Cup|90",
    "Good Day|40",
    "Marie Gold|40",
    "Britannia Cake|75",
    "Cream Cracker|165",
    "Sugar Cracker|165",
    "Lays|25",
    "Bhujia|5",
    "Soya Stick|5",
    "Kwiks Cheeseball|10",
    "Nabati Wafer|50",
    "Tin Fish Big|115",
    "Tin Fish Small|55",
    "Tuna Fish|165"
  ].map((x, i) => {
    const [name, price] = x.split("|");
    return [name, name.split(" ")[0], "Packaged & Instant Foods", Number(price), "pack", i === 12 ? 0 : 6 + i];
  }),
  ...[
    "Apple Juice 1000ml|100",
    "Apple Juice 300ml|30",
    "Mango Juice 1000ml|75",
    "Mango Juice 300ml|25",
    "Guava Juice 1000ml|75",
    "Guava Juice 300ml|30",
    "Coke 1500ml|70",
    "Coke 600ml|40",
    "Coke 300ml|30",
    "Fanta 1500ml|70",
    "Fanta 600ml|40",
    "Fanta 300ml|30",
    "Sprite 1500ml|70",
    "Sprite 600ml|40",
    "Sprite 300ml|30",
    "Red Bull|75",
    "Energy Drink|80",
    "Taazgi Premium 100g|40",
    "Taazgi Gold 250g|145",
    "Jasmine Tea Leaf|null",
    "Lipton Ice Tea|85",
    "Suja Pati|50",
    "Coffee Big|445",
    "Coffee Small|285",
    "Lassi|25",
    "Appy|15",
    "Amul Kool|40",
    "Milkshake Vanilla|55",
    "Milkshake Cold Coffee|55",
    "Milkshake Strawberry|55",
    "Milkshake Butterscotch|55"
  ].map((x, i) => {
    const [name, p] = x.split("|");
    return [
      name,
      name.split(" ")[0],
      "Beverages",
      p === "null" ? null : Number(p),
      name.includes("Suja") ? "packet" : "bottle",
      5 + (i % 20)
    ];
  }),
  ...[
    "Dettol Soap|10",
    "Santoor Soap|10",
    "Winner Soap|10",
    "Henko Soap|10",
    "Mr. White 1kg|125",
    "Toothpaste 200g|120",
    "Toothpaste 50g|20",
    "Shampoo Packet|2",
    "Shampoo Bottled 340ml|310",
    "Clean & Clear Face Wash 100ml|150",
    "Vaseline|80",
    "Himalaya Lip Balm|40",
    "Harpic 500ml|115",
    "Phenyl|85",
    "Tissue Paper|30",
    "Soft Broom|80",
    "Hard Broom|80"
  ].map((x, i) => {
    const [name, price] = x.split("|");
    return [
      name,
      name.split(" ")[0],
      "Household & Personal Care",
      Number(price),
      name === "Tissue Paper" ? "piece" : "unit",
      i === 7 ? 3 : 8 + i
    ];
  }),
  ...[
    "Gripper Pen|15",
    "Ocean Gel Pen|15",
    "Pencil|5",
    "Eraser|5",
    "Sharpener|5",
    "Notebook 21 \xD7 17cm|70",
    "Notebook 24 \xD7 18cm|52",
    "Notebook 33 \xD7 21cm|70",
    "Geometry Box|145",
    "Ruler|15",
    "Folder|18"
  ].map((x, i) => {
    const [name, price] = x.split("|");
    return [
      name,
      name.split(" ")[0],
      "Stationery",
      Number(price),
      "piece",
      10 + i
    ];
  })
];

export const demoInventory = rawProducts.map(
  ([name, brand, category, price, unit, stock], index) => ({
    id: index + 1,
    name,
    brand,
    category,
    price,
    unit,
    stock: stock ?? 10,
    image: photos[category] || ''
  })
);
