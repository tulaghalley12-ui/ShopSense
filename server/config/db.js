import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is required. Please set it in server/.env');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}



// import mongoose from 'mongoose';
// export async function connectToMongoDB() {
//   try {
//     await mongoose.connect("mongodb+srv://tulaghalley12_db_user:3AtNPq4pueR6YQoN@cluster0.vrd71mf.mongodb.net/shopsense");
//     console.log("You successfully connected to MongoDB!");
//     return mongoose;
//   } catch (err) {
//     console.dir(err);
//   }
// }
// // Call this only when your application terminates
// export async function disconnectFromMongoDB() {
//   await mongoose.connection.close();
// }