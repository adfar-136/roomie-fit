import { getDb } from "@/lib/mongodb";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function GET(req, { params }) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    const db = await getDb();
    const listing = await db.collection("listings").findOne({ _id: new ObjectId(id) });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // Fetch listing owner's lifestyle profile
    const ownerProfile = await db.collection("profiles").findOne({ userId: listing.ownerId });

    // Fetch listing owner's basic account info
    let ownerUser = null;
    if (ObjectId.isValid(listing.ownerId)) {
      ownerUser = await db.collection("user").findOne({ _id: new ObjectId(listing.ownerId) }, { projection: { name: 1, email: 1, image: 1 } });
    }
    if (!ownerUser) {
      ownerUser = await db.collection("user").findOne({ id: listing.ownerId }, { projection: { name: 1, email: 1, image: 1 } });
    }
    if (!ownerUser) {
      ownerUser = await db.collection("user").findOne({ _id: listing.ownerId }, { projection: { name: 1, email: 1, image: 1 } });
    }

    return NextResponse.json({
      listing,
      owner: {
        profile: ownerProfile || null,
        user: ownerUser || null,
      }
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    const body = await req.json();
    const db = await getDb();

    const listing = await db.collection("listings").findOne({ _id: new ObjectId(id) });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    if (listing.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You do not own this listing" }, { status: 403 });
    }

    const allowedUpdates = [
      "title",
      "city",
      "locality",
      "roomType",
      "rent",
      "deposit",
      "amenities",
      "photos",
      "description",
      "availableFrom",
      "status",
    ];

    const updates = {};
    for (const key of allowedUpdates) {
      if (body[key] !== undefined) {
        if (key === "rent" || key === "deposit") {
          updates[key] = Number(body[key]);
        } else if (key === "availableFrom") {
          updates[key] = new Date(body[key]);
        } else {
          updates[key] = body[key];
        }
      }
    }

    updates.updatedAt = new Date();

    await db.collection("listings").updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    const updatedListing = await db.collection("listings").findOne({ _id: new ObjectId(id) });
    return NextResponse.json(updatedListing);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    const db = await getDb();

    const listing = await db.collection("listings").findOne({ _id: new ObjectId(id) });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    if (listing.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You do not own this listing" }, { status: 403 });
    }

    await db.collection("listings").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true, message: "Listing deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
