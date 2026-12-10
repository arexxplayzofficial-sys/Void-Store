import "./globals.css";
import type { Metadata } from "next";
export const metadata:Metadata={title:"VOID GAMES — Play Beyond",description:"Discover your next adventure at VOID GAMES."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
