import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { v2 as cloudinary } from "cloudinary";
import { db, media } from "@/lib/db";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const alt = formData.get("alt") as string ?? "";
    const type = (formData.get("type") as string) ?? "image";

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
            folder: "cms",
            transformation:
              type === "image"
                ? [{ quality: "auto:good", fetch_format: "webp" }]
                : undefined,
          },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        )
        .end(buffer);
    });

    const mediaRecord = await db
      .insert(media)
      .values({
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        alt,
        type: type as any,
        mimeType: file.type,
        size: file.size,
        width: uploadResult.width,
        height: uploadResult.height,
        uploadedBy: session.user.id!,
      })
      .returning();

    return NextResponse.json({ data: mediaRecord[0] }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
