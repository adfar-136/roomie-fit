import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env");
}

const uri = process.env.MONGODB_URI;
const options = {};

let client;
let clientPromise;

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// Client and db instance for Better Auth
const clientInstance = new MongoClient(uri, options);
const db = clientInstance.db(process.env.MONGODB_DB_NAME || "roomiefit");

export async function getDb() {
  const conn = await clientPromise;
  return conn.db(process.env.MONGODB_DB_NAME || "roomiefit");
}

export { clientInstance, db };
export default clientPromise;
