import { getDb } from "@/lib/mongodb";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { computeCompatibility } from "@/lib/compatibility";

export async function GET(req) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "sent";

    const db = await getDb();
    let query = {};
    if (type === "received") {
      query = { toUserId: session.user.id };
    } else {
      query = { fromUserId: session.user.id };
    }

    const interests = await db.collection("interests").find(query).sort({ createdAt: -1 }).toArray();

    const enrichedInterests = await Promise.all(
      interests.map(async (interest) => {
        const otherUserId = type === "received" ? interest.fromUserId : interest.toUserId;

        // Fetch counterpart profile
        const profile = await db.collection("profiles").findOne({ userId: otherUserId });

        // Fetch counterpart account information
        let user = null;
        if (ObjectId.isValid(otherUserId)) {
          user = await db.collection("user").findOne({ _id: new ObjectId(otherUserId) }, { projection: { name: 1, email: 1, image: 1 } });
        }
        if (!user) {
          user = await db.collection("user").findOne({ id: otherUserId }, { projection: { name: 1, email: 1, image: 1 } });
        }
        if (!user) {
          user = await db.collection("user").findOne({ _id: otherUserId }, { projection: { name: 1, email: 1, image: 1 } });
        }

        // Fetch optional listing details
        let listing = null;
        if (interest.listingId) {
          listing = await db.collection("listings").findOne({ _id: new ObjectId(interest.listingId) });
        }

        return {
          ...interest,
          otherUser: {
            profile: profile || null,
            user: user || null,
          },
          listing: listing || null,
        };
      })
    );

    return NextResponse.json(enrichedInterests);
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
    const { toUserId, listingId } = body;

    if (!toUserId) {
      return NextResponse.json({ error: "toUserId is required" }, { status: 400 });
    }

    if (toUserId === session.user.id) {
      return NextResponse.json({ error: "You cannot express interest in yourself" }, { status: 400 });
    }

    const db = await getDb();

    // Retrieve profiles to compute compatibility score
    const profileA = await db.collection("profiles").findOne({ userId: session.user.id });
    const profileB = await db.collection("profiles").findOne({ userId: toUserId });

    const { score } = computeCompatibility(profileA, profileB);

    const newInterest = {
      fromUserId: session.user.id,
      toUserId: toUserId,
      listingId: listingId && ObjectId.isValid(listingId) ? new ObjectId(listingId) : null,
      compatibilityScore: score,
      createdAt: new Date(),
    };

    const result = await db.collection("interests").insertOne(newInterest);

    const createdInterest = {
      _id: result.insertedId,
      ...newInterest,
    };

    return NextResponse.json(createdInterest, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
