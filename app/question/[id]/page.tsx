"use client"

import { supabase } from "../../lib/supabase"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"

export default function QuestionPage(){

const params = useParams()
const questionId = Number(params.id)

  //=========state==========
const [answer, setAnswer] = useState("")
const [savedValues, setSavedValues] = useState<number[]>([])
const [myAnswer, setMyAnswer] = useState<number | null>(null)
const [question, setQuestion] = useState<any>(null)
const [alreadyAnswered, setAlreadyAnswered] = useState(false)

///=========response取得関数==========
const fetchData = async () => {

  const { data, error } = await supabase
    .from("responses")
    .select("value")
    .eq("question_id", questionId)

  if (error) {
    console.error("取得エラー:", error)
    return
  }

  const values = data.map((item) => item.value)
setSavedValues(values)

}

//=========response取得==========
useEffect(() => {
  fetchData()
}, [questionId])

// ========= 自分の回答取得 =========
useEffect(() => {

  const saved = localStorage.getItem(`answered_${questionId}`)

  if (saved) {
    const value = Number(saved)

    setMyAnswer(value)
    setAlreadyAnswered(true)
  }

}, [questionId])

//=========質問テキスト取得=========
useEffect(() => {

  const fetchQuestion = async () => {

    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .eq("id", questionId)
      .single()

    console.log("question:", data)

    if (error) {
      console.error("質問取得エラー:", error)
      return
    }

    setQuestion(data)

  }

  fetchQuestion()

}, [questionId])
  

 //=========回答送信==========
const handleSubmit = async () => {

  const num = Number(answer)

  // 未入力チェック
  if (answer === "") {
    return alert("数字を入力してください")
  }

  if (isNaN(num)) {
    return alert("正しい数値を入力してください")
  }

  // ===== バリデーション（汎用） =====

  // percent専用制限
  if (question?.type === "percent") {
    if (num < 0 || num > 100) {
      return alert("0〜100で入力してください")
    }
  }

  // DBのmin/max制限（全部のタイプに対応）
  if (question?.min_value !== null && num < question.min_value) {
    return alert(`${question.min_value}以上で入力してください`)
  }

  if (question?.max_value !== null && num > question.max_value) {
    return alert(`${question.max_value}以下で入力してください`)
  }

  // 小数処理（必要なら）
  const value =
    question?.step && question.step < 1
      ? num // 小数OK
      : Math.floor(num) // 整数

  // 同じ値チェック
  if (myAnswer === value) {
    return alert("同じ値は送信できません")
  }

  // ===== 保存 =====
  const { error } = await supabase
    .from("responses")
    .insert([
      {
        question_id: questionId,
        value: value,
      },
    ])

  if (error) {
    console.error(error)
    alert("保存失敗")
    return
  }

  // ===== state更新 =====
  setMyAnswer(value)

  localStorage.setItem(`answered_${questionId}`, String(value))

  setAlreadyAnswered(true)

  fetchData()
}

  // ===== 統計計算 =====
const data = savedValues

// 合計
const sum = data.reduce((acc, num) => acc + num, 0)

// 平均
const mean = data.length > 0 ? sum / data.length : 0

// 最大値
const max = data.length > 0 ? Math.max(...data) : null

// 最小値
const min = data.length > 0 ? Math.min(...data) : null

// 中央値
const median =
  data.length > 0
    ? [...data].sort((a, b) => a - b)[Math.floor(data.length / 2)]
    : null


// ===== 分布 =====
let distribution: Record<string, number> = {}
let myBucket: string | null = null

if (data.length > 0) {

  // =========================
  // ✅ percent専用ロジック
  // =========================
  if (question?.type === "percent") {

    const bins: Record<string, number> = {}

    data.forEach((num) => {
      let bucket

      if (num <= 10) {
        bucket = "0-10"
      } else {
        const start = Math.floor((num - 1) / 10) * 10 + 1
        const end = start + 9
        bucket = `${start}-${end}`
      }

      bins[bucket] = (bins[bucket] || 0) + 1
    })

    distribution = bins

    // 自分の区間
    if (myAnswer !== null) {
      if (myAnswer <= 10) {
        myBucket = "0-10"
      } else {
        const start = Math.floor((myAnswer - 1) / 10) * 10 + 1
        const end = start + 9
        myBucket = `${start}-${end}`
      }
    }

  // =========================
  // ✅ 汎用ロジック（個数・時間など）
  // =========================
  } else {

    const minVal = min ?? 0
    const maxVal = max ?? 0

    const binCount = 10
    const range = maxVal - minVal || 1
    const binSize = Math.ceil(range / binCount)

    const bins: Record<string, number> = {}

    data.forEach((num) => {
      const index = Math.floor((num - minVal) / binSize)
      const start = minVal + index * binSize
      const end = start + binSize - 1

      const label = `${start}-${end}`

      bins[label] = (bins[label] || 0) + 1

      // 自分の区間
      if (myAnswer !== null && num === myAnswer) {
        myBucket = label
      }
    })

    distribution = bins
  }
}

// グラフ並び替え
const sortedEntries = Object.entries(distribution).sort((a, b) => {
  const aStart = Number(a[0].split("-")[0])
  const bStart = Number(b[0].split("-")[0])
  return aStart - bStart
})

// 最大人数（グラフ用）
const maxCount = Math.max(...Object.values(distribution), 1)

// ===== 本物多数派ロジック =====
let majorityType = null

if (myBucket !== null && data.length > 0) {
  // 一番人数が多い区間を探す
  const maxCount = Math.max(...Object.values(distribution))

  const myCount = distribution[myBucket] || 0

  if (myCount === maxCount) {
    majorityType = "多数派"
  } else {
    majorityType = "少数派"
  }
}

 // ===== 表示（UI部分） =====
return (

  // ===== 画面全体の背景 =====
  // 画面全体にグラデーション背景をつけて中央にコンテンツを配置
  <div
    style={{
      minHeight: "100vh",
      background: "linear-gradient(to bottom, #e8f5e9, #c8e6c9)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "'Segoe UI', 'Hiragino Maru Gothic ProN', sans-serif",
    }}
  >

    {/* ===== メインカード =====
        実際のアプリの中身を入れているカードUI */}
    <div
      style={{
        backgroundColor: "rgba(255,255,255,0.9)",
        backdropFilter: "blur(4px)",
        padding: "40px",
        color: "#333",
        borderRadius: "16px",
        width: "420px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        transition: "0.3s",
      }}
    >

      {/* ===== ロゴ表示 ===== */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <img
          src="/logo3.png"
          alt="percentの森ロゴ"
          style={{
            width: "320px",
          }}
        />
      </div>

      {/* ===== 質問文表示 =====
          Supabaseのquestionsテーブルから取得した質問 */}
      <p
  style={{
    textAlign: "center",
    marginBottom: "20px",
    color: "#333"
  }}
>
  {question?.text}
</p>


      {/* ===== パーセント入力欄 =====
          ユーザーが自分の回答を入力する */}
      <input
        type="number"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={alreadyAnswered}
        placeholder={alreadyAnswered ? "回答済みです" : `例：${question?.example ?? ""}`}
        min={question?.min_value ?? 0}
        max={question?.max_value ?? undefined}
        step={question?.step ?? 1}
        style={{
          padding: "10px",
          width: "100%",
          marginBottom: "10px",
          borderRadius: "8px",
          border: "1px solid #ccc",
  }}
/>
      

      {/* ===== 送信ボタン =====
          handleSubmitでSupabaseに保存 */}
      <button
        onClick={handleSubmit}
        disabled={alreadyAnswered}
        style={{
          padding: "10px",
          width: "100%",
          backgroundColor: "#2e7d32",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
      {alreadyAnswered ? "回答済み" : "送信"}
      </button>
      {myAnswer !== null && (
  <p style={{ marginTop: "20px", fontWeight: "bold" }}>
    あなたの回答：{myAnswer}%
  </p>
      )}


      {/* ===== 統計情報表示 ===== */}

      {/* 回答数 */}
      <h2>現在の回答数：{savedValues.length}</h2>

      {/* 平均 */}
      <h2>平均：{mean.toFixed(1)}%</h2>

      {/* 中央値 */}
      <h2>中央値：{median ?? "-"}%</h2>


      {/* ===== 自分の回答がどの範囲か表示 ===== */}
      {myBucket !== null && (
        <h3
          style={{ marginTop: "10px", color: "#2e7d32" }}
        >
          あなたは {myBucket}% 派です
        </h3>
      )}


      {/* ===== 多数派か少数派か判定 ===== */}
      {majorityType && (
        <h3
          style={{
            color: majorityType === "多数派" ? "#2e7d32" : "#e53935",
          }}
        >
          あなたは {majorityType} です
        </h3>
      )}


      {/* ===== 分布グラフ表示 =====*/}
      <div style={{ marginTop: "30px" }}>
        {sortedEntries.map(([range, count]) => (
          <div key={range} style={{ marginBottom: "8px" }}>

            {/* 範囲ラベル */}
            <div>
              {range}%
            </div>

            {/* 棒グラフ */}
           <div
style={{
  background: "#e0e0e0",
  height: "20px",
  borderRadius: "999px",
  overflow: "hidden"
}}
>

<div
title={`${count}人`}
style={{
  background:
    range === myBucket
      ? "linear-gradient(90deg,#ff8a80,#e53935)"
      : "#2e7d32",

  width: `${(count / maxCount) * 100}%`,
  height: range === myBucket ? "26px" : "20px",
  borderRadius: "999px"
}}
/>

</div>
          </div>
        ))}
      </div>

    </div>
  </div>
)
}