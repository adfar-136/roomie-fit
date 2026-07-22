import { getDb } from "@/lib/mongodb";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";

export async function GET(req) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();
    const profile = await db.collection("profiles").findOne({ userId: session.user.id });
    return NextResponse.json(profile || null);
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
      age,
      gender,
      currentCity,
      targetCity,
      sleepSchedule,
      cleanliness,
      foodPreference,
      smoking,
      drinking,
      socializing,
      noiseTolerance,
      budgetMin,
      budgetMax,
      moveInDate,
      bio,
    } = body;

    // A profile is complete only if all required fields are filled out
    const profileComplete = !!(
      age && Number(age) > 0 &&
      gender &&
      currentCity && currentCity.trim().length > 0 &&
      targetCity && targetCity.trim().length > 0 &&
      sleepSchedule &&
      cleanliness && Number(cleanliness) >= 1 && Number(cleanliness) <= 5 &&
      foodPreference &&
      smoking &&
      drinking &&
      socializing &&
      noiseTolerance &&
      budgetMin !== undefined && budgetMin !== null &&
      budgetMax !== undefined && budgetMax !== null &&
      bio && bio.trim().length > 0
    );

    const updateDoc = {
      userId: session.user.id,
      age: age ? Number(age) : null,
      gender: gender || null,
      currentCity: currentCity || null,
      targetCity: targetCity || null,
      sleepSchedule: sleepSchedule || null,
      cleanliness: cleanliness ? Number(cleanliness) : null,
      foodPreference: foodPreference || null,
      smoking: smoking || null,
      drinking: drinking || null,
      socializing: socializing || null,
      noiseTolerance: noiseTolerance || null,
      budgetMin: budgetMin !== undefined && budgetMin !== null ? Number(budgetMin) : null,
      budgetMax: budgetMax !== undefined && budgetMax !== null ? Number(budgetMax) : null,
      moveInDate: moveInDate ? new Date(moveInDate) : null,
      bio: bio ? bio.substring(0, 300) : null,
      profileComplete,
      updatedAt: new Date(),
    };

    await db.collection("profiles").updateOne(
      { userId: session.user.id },
      {
        $set: updateDoc,
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );

    const profile = await db.collection("profiles").findOne({ userId: session.user.id });
    return NextResponse.json(profile);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
