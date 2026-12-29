import mongoose from "mongoose";
import { products } from "../../pixelmart-client/src/data/products";

import { env } from "../src/config/env";
import AuthUser from "../src/modules/auth/auth.model";
import Seller from "../src/modules/sellers/seller.model";
import Category from "../src/modules/categories/category.model";
import Product from "../src/modules/products/product.model";

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function seedProducts() {
  try {
    await mongoose.connect(env.DATABASE_URL);
    console.log("MongoDB connected.");

    // Find an existing seller
    let seller = await Seller.findOne({
      isActive: true,
      isApproved: true,
    });

    if (!seller) {
      seller = await Seller.findOne({ isActive: true });
    }

    if (!seller) {
      const sellerUser = await AuthUser.findOne({
        role: "seller",
        isBlocked: false,
      });

      if (!sellerUser) {
        throw new Error("No seller account found. Create a seller account first.");
      }

      seller = await Seller.create({
        user: String(sellerUser._id),
        shopName: "Pixel Creative Studio",
        description: "Demo digital product seller for PixelMart.",
        phone: "0000000000",
        address: "Demo Address",
        isApproved: true,
        isActive: true,
      });
    }

    const categoryNames = ["UI Kits", "Templates", "Graphics"];
    const categoryMap = new Map<string, string>();

    for (const name of categoryNames) {
      const category = await Category.findOneAndUpdate(
        { slug: slugify(name) },
        {
          $setOnInsert: {
            name,
            slug: slugify(name),
            description: `${name} digital products`,
            isActive: true,
          },
        },
        { upsert: true, new: true }
      );

      categoryMap.set(name, String(category._id));
    }

    let inserted = 0;
    let skipped = 0;

    for (const item of products) {
      const categoryId = categoryMap.get(item.category);

      if (!categoryId) {
        skipped++;
        continue;
      }

      const slug = slugify(item.name);

      const exists = await Product.findOne({ slug });

      if (exists) {
        skipped++;
        continue;
      }

      await Product.create({
        name: item.name,
        slug,
        description: item.description,
        shortDescription: item.description.slice(0, 150),
        price: item.price,
        thumbnail: item.image,
        images: [item.image],
        category: categoryId,
        seller: String(seller.user),
        tags: [item.category],
        fileUrl: `https://example.com/demo-files/${slug}.zip`,
        fileFormat: "ZIP",
        status: "published",
        isFeatured: false,
        salesCount: 0,
        averageRating: item.rating,
        totalReviews: item.reviews,
      });

      inserted++;
    }

    console.log("--------------------------------");
    console.log(`Products inserted: ${inserted}`);
    console.log(`Products skipped: ${skipped}`);
    console.log("Categories ready: 3");
    console.log("--------------------------------");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
