"use client"

import { useRouter } from "next/navigation"

export default function Home() {

const router = useRouter()

return (

<div
style={{
  minHeight: "100vh",
  background: "linear-gradient(to bottom,#e8f5e9,#c8e6c9)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontFamily: "'Segoe UI','Hiragino Maru Gothic ProN',sans-serif"
}}
>

<div
style={{
  background: "rgba(255,255,255,0.9)",
  padding: "50px",
  borderRadius: "16px",
  width: "100%",
  maxWidth:"420px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
}}
>

<img
src="/logo3.png"
style={{width:"320px", marginBottom:"20px"}}
/>

<p style={{
  textAlign: "center",
  lineHeight: "1.8",
  whiteSpace: "pre-line",
  color: "#333"
}}>
{`人の感覚は意外と違う。

「普通って何％？」

そんな疑問を
みんなの回答で見える化する場所です。`}
</p>

<button
onClick={() => router.push("/questions")}
style={{
  marginTop:"30px",
  padding:"14px",
  width:"100%",
  fontSize:"18px",
  background:"#2e7d32",
  color:"white",
  border:"none",
  borderRadius:"10px",
  cursor:"pointer"
}}
>
今すぐ回答する
</button>

</div>
</div>

)

}