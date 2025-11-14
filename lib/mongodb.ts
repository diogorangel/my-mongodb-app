// lib/mongodb.ts

import { MongoClient, ServerApiVersion } from "mongodb";

// 1. Check for the URI
const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Invalid environment variable: MONGODB_URI is not set.");
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

const clientOptions = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
};

if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable so the client promise is preserved 
  // across module reloads caused by Next.js HMR.
  
  // Use a type assertion to safely access the global object
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };
  
  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, clientOptions);
    // Cache the promise that resolves when the connection is successful
    globalWithMongo._mongoClientPromise = client.connect(); 
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, clientOptions);
  clientPromise = client.connect();
}

// Export a module-scoped MongoClient promise. This promise resolves to the 
// single, cached MongoDB client instance.
export default clientPromise;