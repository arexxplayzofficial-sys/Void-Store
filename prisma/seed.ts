import { PrismaClient } from "@prisma/client";
const prisma=new PrismaClient();
async function main(){
 const samples=[
  {slug:"cyberpunk-2077",title:"Cyberpunk 2077",category:"RPG",platform:"PC",pricePaisa:299900,description:"An open-world action-adventure RPG set in Night City."},
  {slug:"red-dead-redemption-2",title:"Red Dead Redemption 2",category:"Adventure",platform:"PC",pricePaisa:249900,description:"An epic tale of life in America's unforgiving heartland."},
  {slug:"forza-horizon-5",title:"Forza Horizon 5",category:"Racing",platform:"PC",pricePaisa:349900,description:"Explore the vibrant open world landscapes of Mexico."},
  {slug:"hades",title:"Hades",category:"Indie",platform:"PC",pricePaisa:124900,description:"Battle out of the Underworld in this rogue-like dungeon crawler."}
 ];
 for(const g of samples)await prisma.game.upsert({where:{slug:g.slug},update:{},create:{...g,isPublished:true}});
}
main().finally(()=>prisma.$disconnect());
