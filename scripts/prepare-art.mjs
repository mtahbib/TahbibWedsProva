// Converts the source art in art/ into web assets in public/img. Run: node scripts/prepare-art.mjs
import sharp from "sharp";
const A = (f) => `art/${f}`, O = (f) => `public/img/${f}`;
const FRONT = A("Burgundy cover with gold T & P.png");

// Portrait cover (2:3, same as the card), monogram centred
await sharp(FRONT).extract({ left: 362, top: 0, width: 724, height: 1086 }).webp({ quality: 86 }).toFile(O("invitation-front.webp"));
// Plain burgundy paper for the flaps (monogram-free side strips)
await sharp(FRONT).extract({ left: 0, top: 0, width: 380, height: 1086 }).webp({ quality: 80 }).toFile(O("paper-left.webp"));
await sharp(FRONT).extract({ left: 1068, top: 0, width: 380, height: 1086 }).webp({ quality: 80 }).toFile(O("paper-right.webp"));

// Transparent gold monogram: key burgundy out on the green channel
{
  const { data, info } = await sharp(FRONT).extract({ left: 395, top: 290, width: 650, height: 480 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const a = Math.max(0, Math.min(1, (data[i + 1] - 45) / 90));
    data[i + 3] = Math.round(a * 255);
  }
  await sharp(data, { raw: info }).resize(420).webp({ quality: 85, alphaQuality: 90 }).toFile(O("tp-monogram.webp"));
}

// Seal: trim to the disc and mask to a circle
{
  const s = 360, r = s / 2;
  const mask = Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${r}" cy="${r}" r="${r - 6}" fill="#fff"/></svg>`);
  await sharp(A("Burgundy-gold T & P wedding seal.png")).resize(s, s, { fit: "cover" }).composite([{ input: mask, blend: "dest-in" }]).webp({ quality: 85 }).toFile(O("tp-seal.webp"));
}

await sharp(A("Elegant burgundy botanical wedding invitation.png")).webp({ quality: 88 }).toFile(O("invitation-card.webp"));
// Share preview (WhatsApp etc. prefer JPEG)
await sharp(A("Burgundy Wedding Invitation, T & P Seal.png")).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82 }).toFile("app/opengraph-image.jpg");
