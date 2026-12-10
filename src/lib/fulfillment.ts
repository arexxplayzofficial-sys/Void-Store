import { prisma } from "@/lib/prisma";
import { createDecipheriv, createHash } from "node:crypto";

/**
 * Keys are encrypted at rest using AES-256-GCM. Set GAME_KEY_SECRET to
 * 64 hex chars (32 bytes). Never store plaintext keys in the database.
 */
function decryptKey(value: string) {
  const secret = process.env.GAME_KEY_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error("GAME_KEY_SECRET must be 64 hex chars");
  const [ivHex, tagHex, dataHex] = value.split(":");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(secret,"hex"), Buffer.from(ivHex,"hex"));
  decipher.setAuthTag(Buffer.from(tagHex,"hex"));
  return Buffer.concat([decipher.update(Buffer.from(dataHex,"hex")),decipher.final()]).toString("utf8");
}
export function encryptKey(plain: string) {
  const { randomBytes, createCipheriv } = require("node:crypto");
  const secret = process.env.GAME_KEY_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error("GAME_KEY_SECRET must be 64 hex chars");
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", Buffer.from(secret,"hex"), iv);
  const data = Buffer.concat([cipher.update(plain,"utf8"),cipher.final()]);
  return `${iv.toString("hex")}:${cipher.getAuthTag().toString("hex")}:${data.toString("hex")}`;
}
export async function fulfillPaidOrder(orderId: string) {
  return prisma.$transaction(async tx => {
    const order = await tx.order.findUnique({where:{id:orderId},include:{items:true}});
    if (!order || !["PAID","FULFILLED"].includes(order.status)) throw new Error("Order is not paid");
    const delivered: {game:string; key:string}[] = [];
    for (const item of order.items) {
      let existing = await tx.gameKey.findUnique({where:{orderItemId:item.id},include:{game:true}});
      if (!existing) {
        const available = await tx.gameKey.findFirst({where:{gameId:item.gameId,status:"AVAILABLE",orderItemId:null},orderBy:{createdAt:"asc"}});
        if (!available) throw new Error(`Out of stock for game ${item.gameId}`);
        existing = await tx.gameKey.update({where:{id:available.id},data:{status:"SOLD",orderItemId:item.id},include:{game:true}});
      }
      delivered.push({game:existing.game.title,key:decryptKey(existing.encryptedKey)});
    }
    await tx.order.update({where:{id:orderId},data:{status:"FULFILLED"}});
    return delivered;
  });
}
