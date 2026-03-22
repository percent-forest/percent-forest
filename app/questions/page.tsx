"use client"

import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import Link from "next/link"

export default function QuestionsPage() {

  // ===== state =====
  const [questions, setQuestions] = useState<any[]>([])


  // ===== 質問取得 =====
  useEffect(() => {
    fetchQuestions()
  }, [])


  const fetchQuestions = async () => {

  const { data, error } = await supabase
    .from("questions")
    .select("*")

  console.log("data:", data)
  console.log("error:", error)

  if (error) {
    console.error(error)
    return
  }

  setQuestions(data)
}

  // ===== 表示 =====
  return (

<div
  style={{
    minHeight: "100vh",
    background: "linear-gradient(to bottom, #e8f5e9, #c8e6c9)",
    display: "flex",
    justifyContent: "center",
    paddingTop: "60px",
    color: "#333",
    fontFamily: "'Segoe UI', 'Hiragino Maru Gothic ProN', sans-serif",
  }}
>

  <div style={{ width: "420px" }}>

    {/* ロゴ */}
    <div style={{ textAlign: "center", marginBottom: "30px" }}>
      <img src="/logo3.png" style={{ width: "460px" }} />
    </div>

    <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
      質問一覧
    </h2>

    {questions.map((q) => (

      <Link
        key={q.id}
        href={`/question/${q.id}`}
        style={{ textDecoration: "none" }}
      >

        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "12px",
            marginBottom: "15px",
            boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
            cursor: "pointer",
          }}
        >

          {q.text}

        </div>

      </Link>

    ))}

  </div>

</div>

)
}