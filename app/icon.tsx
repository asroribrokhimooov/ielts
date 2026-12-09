import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#0066cc", color: "#fff", borderRadius: 14, fontSize: 47, fontWeight: 800, lineHeight: 1,
    }}>e</div>, size,
  );
}
