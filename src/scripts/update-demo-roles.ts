import connectDatabase from "../config/database";
import User from "../modules/users/user.model";
import mongoose from "mongoose";

const updateDemoRoles = async () => {
  try {
    await connectDatabase();

    const updates = [
      {
        email: "adnanseller@example.com",
        role: "seller",
      },
      {
        email: "adnanadmin@example.com",
        role: "admin",
      },
    ];

    for (const item of updates) {
      const result = await User.updateOne(
        { email: item.email },
        { $set: { role: item.role } }
      );

      if (result.matchedCount === 0) {
        console.log(`User not found: ${item.email}`);
      } else {
        console.log(`${item.email} role updated to ${item.role}`);
      }
    }

    console.log("Demo roles updated successfully!");
  } catch (error) {
    console.error("Role update failed:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

updateDemoRoles();