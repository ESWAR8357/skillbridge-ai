import "dotenv/config";
import mongoose from "mongoose";

// Run only during a maintenance window, before starting the upgraded API.
if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
try {
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
  const users = mongoose.connection.collection("users");
  const indexes = await users.indexes();
  const email = indexes.find((index) => index.name === "email_1");
  if (email && (!email.sparse || !email.unique)) {
    await users.dropIndex("email_1");
  }
  await users.createIndex({ email: 1 }, { unique: true, sparse: true });
  const result = await users.updateMany(
    { revision: { $exists: false } },
    { $set: { revision: 0 } },
  );
  console.log(
    JSON.stringify({
      migrated: true,
      initializedRevisions: result.modifiedCount,
    }),
  );
} catch {
  console.error(
    "Account migration failed. Keep the API offline and inspect the database privately.",
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
