"use strict";

// Sample shop catalogue: crypto hardware wallets, grouped by brand under a
// "Hardware Wallets" category.
//
// Prices are in naira, converted from the makers' US list prices at roughly
// ₦1,600 to the dollar. Check them before you take real orders; you can edit
// prices, stock and images from the admin panel.
//
// max_order is shown on the product page as the number in stock.
// Product pictures are simple illustrations in public_html/assets/shop.

const CATEGORY = { name: "Hardware Wallets", slug: "hardware-wallets" };

const BRANDS = [
  { name: "Ledger", slug: "ledger-wallets" },
  { name: "Trezor", slug: "trezor-wallets" },
  { name: "Other Brands", slug: "other-hardware-wallets" },
];

const PRODUCTS = [
  {
    brand: "ledger-wallets",
    title: "Ledger Nano S Plus",
    slug: "ledger-nano-s-plus",
    price: 126500,
    stock: 25,
    description: [
      "The entry point to Ledger's range. Your private keys stay on a certified secure element chip, and every transaction is checked and approved on the device's own screen.",
      "",
      "- Connects to a computer or Android phone over USB-C",
      "- Room for up to 100 apps at once",
      "- Works with the Ledger Live app and many third-party wallets",
      "- Supports thousands of coins and tokens, including Bitcoin, Ethereum and USDT",
    ],
  },
  {
    brand: "ledger-wallets",
    title: "Ledger Nano X",
    slug: "ledger-nano-x",
    price: 238500,
    stock: 20,
    description: [
      "Ledger's Bluetooth wallet for managing crypto from your phone. Keys stay on a certified secure element chip, and each transaction must be confirmed with the buttons on the device.",
      "",
      "- Bluetooth for the Ledger Live mobile app, USB-C for computers",
      "- Built-in rechargeable battery",
      "- Room for up to 100 apps at once",
      "- Supports thousands of coins and tokens",
    ],
  },
  {
    brand: "ledger-wallets",
    title: "Ledger Flex",
    slug: "ledger-flex",
    price: 398500,
    stock: 10,
    description: [
      "A credit-card-sized wallet with a 2.8-inch E Ink touchscreen, so you can read the full details of a transaction before you sign it.",
      "",
      "- Bluetooth, NFC and USB-C",
      "- Secure element chip certified to CC EAL6+",
      "- Sign in Ledger Live and in supported third-party wallets",
      "- Supports thousands of coins and tokens",
    ],
  },
  {
    brand: "ledger-wallets",
    title: "Ledger Stax",
    slug: "ledger-stax",
    price: 638500,
    stock: 6,
    description: [
      "Ledger's flagship: a 3.7-inch curved E Ink touchscreen in a body the size of a credit card. The screen can show a picture of your choice while the device is locked.",
      "",
      "- Bluetooth, NFC and USB-C",
      "- Wireless charging and built-in magnets",
      "- Secure element chip certified to CC EAL6+",
      "- Supports thousands of coins and tokens",
    ],
  },
  {
    brand: "trezor-wallets",
    title: "Trezor Safe 3",
    slug: "trezor-safe-3",
    price: 126500,
    stock: 20,
    description: [
      "An affordable Trezor with open-source firmware and a secure element chip that protects your PIN and recovery phrase.",
      "",
      "- Two-button controls and an OLED screen for checking every transaction",
      "- USB-C connection",
      "- Optional multi-share backup splits your recovery phrase into several parts",
      "- Managed with the Trezor Suite app",
    ],
  },
  {
    brand: "trezor-wallets",
    title: "Trezor Safe 5",
    slug: "trezor-safe-5",
    price: 270500,
    stock: 12,
    description: [
      "Trezor's touchscreen model: a colour touchscreen under Gorilla Glass, with haptic feedback when you confirm a transaction.",
      "",
      "- Secure element chip certified to CC EAL6+ and open-source firmware",
      "- USB-C connection",
      "- Optional multi-share backup",
      "- Managed with the Trezor Suite app",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "Keystone 3 Pro",
    slug: "keystone-3-pro",
    price: 238500,
    stock: 10,
    description: [
      "A fully air-gapped wallet: it never connects to your computer or phone by cable or Bluetooth. Transactions pass back and forth as QR codes scanned with its camera.",
      "",
      "- 4-inch touchscreen",
      "- Fingerprint unlock",
      "- Three secure element chips and open-source firmware",
      "- Works with MetaMask, Sparrow and other wallets through QR codes",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "BitBox02",
    slug: "bitbox02",
    price: 240000,
    stock: 10,
    description: [
      "A small Swiss-made wallet you control by touch: slide and tap along its edges to approve transactions on the screen.",
      "",
      "- Back up your wallet to the included microSD card as well as on paper",
      "- USB-C, works with computers and Android phones",
      "- Secure chip and open-source firmware",
      "- Managed with the BitBoxApp",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "Coldcard Mk4",
    slug: "coldcard-mk4",
    price: 253000,
    stock: 8,
    description: [
      "A Bitcoin-only wallet for keeping your keys fully offline. Coldcard can sign transactions from a microSD card or over NFC without ever being plugged into a computer.",
      "",
      "- Bitcoin only",
      "- Two secure element chips",
      "- Number keypad for entering your PIN",
      "- Duress PIN and brick-me PIN options",
      "- Works with Sparrow, Electrum and other Bitcoin wallets",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "SafePal S1 Pro",
    slug: "safepal-s1-pro",
    price: 144000,
    stock: 15,
    description: [
      "An air-gapped wallet that signs transactions through QR codes using its built-in camera, so it never needs a cable or Bluetooth connection.",
      "",
      "- Colour screen and physical buttons",
      "- Secure element chip",
      "- Wipes its keys if someone tries to tamper with it",
      "- Pairs with the SafePal mobile app",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "Tangem Wallet (2 cards)",
    slug: "tangem-wallet-2-cards",
    price: 88000,
    stock: 30,
    description: [
      "A crypto wallet in the shape of a bank card. Tap a card against your phone to approve a transaction; the second card is your backup.",
      "",
      "- Uses your phone's NFC: no cable, battery or charging",
      "- Secure element chip certified to CC EAL6+",
      "- Water and dust resistant (IP68)",
      "- Works with the Tangem app on iPhone and Android",
    ],
  },
  {
    brand: "other-hardware-wallets",
    title: "Blockstream Jade Plus",
    slug: "blockstream-jade-plus",
    price: 238500,
    stock: 10,
    description: [
      "An open-source wallet for Bitcoin with a camera for QR code signing, so it can stay completely offline.",
      "",
      "- Bitcoin and Liquid network support",
      "- Connects by QR code, USB-C or Bluetooth",
      "- Open-source hardware and firmware",
      "- Works with Blockstream's own app, Sparrow and other Bitcoin wallets",
    ],
  },
];

const productSlugs = PRODUCTS.map((p) => p.slug);
const brandSlugs = BRANDS.map((b) => b.slug);

async function idsBySlug(queryInterface, table, slugs) {
  const rows = await queryInterface.select(null, table, {
    where: { slug: slugs },
    attributes: ["id", "slug"],
  });
  return Object.fromEntries(rows.map((r) => [r.slug, r.id]));
}

module.exports = {
  up: async (queryInterface) => {
    const now = Date.now();
    const stamp = (i = 0) => new Date(now - i * 1000);

    await queryInterface.bulkInsert("parentgroups", [
      { ...CATEGORY, createdAt: stamp(), updatedAt: stamp() },
    ]);
    await queryInterface.bulkInsert(
      "groups",
      BRANDS.map((b) => ({ ...b, createdAt: stamp(), updatedAt: stamp() }))
    );

    // The shop lists the newest products first, so products further down
    // this list get older timestamps.
    await queryInterface.bulkInsert(
      "products",
      PRODUCTS.map((p, i) => {
        const image = `/assets/shop/${p.slug}.svg`;
        return {
          title: p.title,
          slug: p.slug,
          price: p.price,
          min_order: 1,
          max_order: p.stock,
          quantity: 1,
          image_one: image,
          image_two: image,
          image_three: image,
          description: p.description.join("\n"),
          createdAt: stamp(i),
          updatedAt: stamp(i),
        };
      })
    );

    const [category] = Object.values(
      await idsBySlug(queryInterface, "parentgroups", [CATEGORY.slug])
    );
    const groups = await idsBySlug(queryInterface, "groups", brandSlugs);
    const products = await idsBySlug(queryInterface, "products", productSlugs);

    await queryInterface.bulkInsert(
      "parentgroup_groups",
      brandSlugs.map((slug) => ({
        parentgroupId: category,
        groupId: groups[slug],
        createdAt: stamp(),
        updatedAt: stamp(),
      }))
    );
    await queryInterface.bulkInsert(
      "group_products",
      PRODUCTS.map((p) => ({
        groupId: groups[p.brand],
        productId: products[p.slug],
        createdAt: stamp(),
        updatedAt: stamp(),
      }))
    );
  },

  down: async (queryInterface) => {
    const groups = Object.values(await idsBySlug(queryInterface, "groups", brandSlugs));
    const products = Object.values(await idsBySlug(queryInterface, "products", productSlugs));

    if (products.length) await queryInterface.bulkDelete("group_products", { productId: products });
    if (groups.length) await queryInterface.bulkDelete("parentgroup_groups", { groupId: groups });
    await queryInterface.bulkDelete("products", { slug: productSlugs });
    await queryInterface.bulkDelete("groups", { slug: brandSlugs });
    await queryInterface.bulkDelete("parentgroups", { slug: CATEGORY.slug });
  },
};
