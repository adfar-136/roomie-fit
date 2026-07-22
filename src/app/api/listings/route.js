import { getDb } from "@/lib/mongodb";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city");
    const roomType = searchParams.get("roomType");
    const minBudget = searchParams.get("minBudget");
    const maxBudget = searchParams.get("maxBudget");

    const query = { status: "active" };

    if (city) {
      query.city = { $regex: new RegExp(city.trim(), "i") };
    }
    if (roomType) {
      query.roomType = roomType;
    }
    if (minBudget || maxBudget) {
      query.rent = {};
      if (minBudget) {
        query.rent.$gte = Number(minBudget);
      }
      if (maxBudget) {
        query.rent.$lte = Number(maxBudget);
      }
    }

    const db = await getDb();
    const listings = await db.collection("listings").find(query).sort({ createdAt: -1 }).toArray();
    return NextResponse.json(listings);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const db = await getDb();

    const {
      title,
      city,
      locality,
      roomType,
      rent,
      deposit,
      amenities,
      photos,
      description,
      availableFrom,
    } = body;

    if (!title || !city || !roomType || !rent) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newListing = {
      ownerId: session.user.id,
      title,
      city,
      locality: locality || "",
      roomType,
      rent: Number(rent),
      deposit: deposit ? Number(deposit) : 0,
      amenities: Array.isArray(amenities) ? amenities : [],
      photos: Array.isArray(photos) ? photos : [],
      description: description || "",
      availableFrom: availableFrom ? new Date(availableFrom) : new Date(),
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("listings").insertOne(newListing);
    
    const createdListing = {
      _id: result.insertedId,
      ...newListing,
    };

    return NextResponse.json(createdListing, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
