import { Tx } from "./common";
import type { Principal } from "../auth/access";

type Message = {kind:string; title:string; body:string; target?:string};
export async function notify(tx:Tx, eventKey:string, recipients:string[], message:Message, sender?:Principal) {
  if (!recipients.length) return;
  const existing = await tx.notification.findUnique({where:{eventKey},select:{id:true}});
  if (existing) return;
  await tx.notification.create({data:{
    ...message, eventKey, senderId:sender?.id, senderName:sender?.displayName, senderRole:sender?.role,
    deliveries:{createMany:{data:[...new Set(recipients)].map(recipientId=>({recipientId}))}},
  }});
}
export async function notifyAdmins(tx:Tx, eventKey:string, message:Message) {
  const admins=await tx.user.findMany({where:{role:"admin",active:true},select:{id:true}});
  await notify(tx,eventKey,admins.map(a=>a.id),message);
}