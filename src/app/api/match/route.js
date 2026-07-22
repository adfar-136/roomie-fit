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
    const db = await getDb();
    
    // Fetch current user's profile
    const currentUserProfile = await db.collection("profiles").findOne({ userId: session.user.id });
    
    if (!currentUserProfile || !currentUserProfile.profileComplete) {
      return NextResponse.json(
        { error: "Please complete your profile to find matches" },
        { status: 400 }
      );
    }

    const currentTargetCity = currentUserProfile.targetCity;
    if (!currentTargetCity) {
      return NextResponse.json(
        { error: "Target city is required in your profile to find matches" },
        { status: 400 }
      );
    }

    // Find other complete profiles in the same target city
    const otherProfiles = await db.collection("profiles").find({
      userId: { $ne: session.user.id },
      profileComplete: true,
      targetCity: { $regex: new RegExp(`^${currentTargetCity.trim()}$`, "i") }
    }).toArray();

    // Map profiles, compute compatibility, and enrich with basic user details
    const matches = await Promise.all(
      otherProfiles.map(async (otherProfile) => {
        const { score, breakdown } = computeCompatibility(currentUserProfile, otherProfile);

        let user = null;
        if (ObjectId.isValid(otherProfile.userId)) {
          user = await db.collection("user").findOne({ _id: new ObjectId(otherProfile.userId) }, { projection: { name: 1, email: 1, image: 1 } });
        }
        if (!user) {
          user = await db.collection("user").findOne({ id: otherProfile.userId }, { projection: { name: 1, email: 1, image: 1 } });
        }
        if (!user) {
          user = await db.collection("user").findOne({ _id: otherProfile.userId }, { projection: { name: 1, email: 1, image: 1 } });
        }

        return {
          profile: otherProfile,
          user: user || null,
          compatibility: {
            score,
            breakdown,
          }
        };
      })
    );

    // Sort matches by compatibility score descending
    matches.sort((a, b) => b.compatibility.score - a.compatibility.score);

    return NextResponse.json(matches);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
