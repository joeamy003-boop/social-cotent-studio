import type { Platform } from "@/types";

// These mirror demo/sample-inputs.md so the UI can offer one-tap examples.
// (demo/ itself is left untouched; this is app-side data for the picker.)

export interface Sample {
  id: string;
  label: string;
  brandVoice: string;
  platforms: Platform[];
  source: string;
}

export const SAMPLES: Sample[] = [
  {
    id: "product",
    label: "產品發布",
    brandVoice: "專業但親切，面向開發者與產品團隊",
    platforms: ["x", "linkedin", "instagram", "facebook"],
    source:
      "我們今天推出 Notion 的新功能「AI 會議助手」。它能在你開線上會議時自動記錄重點，會議結束後 30 秒內產出一份結構化筆記，包含：討論摘要、決議事項、以及自動指派負責人的待辦清單。目前支援 Zoom、Google Meet、Microsoft Teams。Beta 期間已有超過 5000 個團隊使用，平均每場會議幫使用者省下 25 分鐘的會後整理時間。即日起對所有付費方案開放。",
  },
  {
    id: "opinion",
    label: "行業觀點",
    brandVoice: "有態度、敢講，面向行銷與內容工作者",
    platforms: ["x", "linkedin", "facebook"],
    source:
      "過去一年大家都在說「AI 會取代內容創作者」，但我看到的趨勢正好相反。真正被淘汰的不是創作者，而是「只會生產、不會判斷」的工作方式。AI 讓產出內容的成本趨近於零，這意味著「能寫」不再是門檻，「知道該寫什麼、為誰寫、想達成什麼」才是稀缺能力。內容的競爭，正在從「生產力」轉向「判斷力」。會用 AI 放大判斷的人，會比以前更值錢；把判斷外包給 AI 的人，會最先被取代。",
  },
  {
    id: "event",
    label: "活動預告",
    brandVoice: "活潑、有溫度，面向一般大眾與社群粉絲",
    platforms: ["instagram", "facebook", "x"],
    source:
      "下週六下午兩點，我們要辦第一場線下讀者見面會！地點在台北中山區的一間獨立書店，主題是「在 AI 時代，怎麼保持自己的聲音」。現場會有 60 分鐘的分享 + 30 分鐘的自由交流，還準備了限量的手作筆記本送給前 30 位報名的朋友。名額只有 40 位，想來的記得先報名。期待跟一直在螢幕另一端的你，終於見到面。",
  },
];
