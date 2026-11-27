# RiskAI — เว็บแอปมือถือ AI แชทบอทวิเคราะห์ความเสี่ยงและประกันภัย (คปภ.)

เว็บแอปสำหรับมือถือ (Mobile-first PWA) ที่ออกแบบด้วยโทนสีครีม-กรมท่า-ทอง สไตล์ Neo-Brutalist พร้อมเชื่อมต่อ **Google Gemini AI (`gemini-3.8-flash`)** และฐานความรู้จาก **คปภ. (OIC)** โดยแนะนำ **รายชื่อบริษัทประกันภัยที่ได้รับใบอนุญาตจาก คปภ. ที่เกี่ยวข้องทั้งหมด** อย่างเป็นกลาง

---

## วิธีทดสอบดูหน้าตาเว็บทันที (บนคอมพิวเตอร์)
1. เปิดโฟลเดอร์ `RiskAIchatbot`
2. ดับเบิลคลิกไฟล์ `index.html` เพื่อเปิดใน Chrome หรือ Edge ได้เลย
3. ลองกดใช้งานได้ครบทุกหน้า: **หน้าแรก / แชท AI (โหมดออฟไลน์) / เช็คความเสี่ยง 6 ข้อ / คลังบริษัท คปภ.**

---

## คู่มือนำขึ้นเว็บจริง (GitHub + Vercel) ฉบับมือใหม่ ไม่ต้องเขียนโค้ด

### ขั้นที่ 1: ขอ Gemini API Key (ฟรี)
1. ไปที่ https://aistudio.google.com/apikey และล็อกอินด้วยบัญชี Google
2. กดปุ่ม **Create API key**
3. กด **Copy** รหัส API Key เก็บไว้ก่อน (ห้ามโพสต์ลงสาธารณะ)

### ขั้นที่ 2: อัปโหลดไฟล์ขึ้น GitHub (แบบลากวาง ไม่ต้องใช้ Terminal)
1. สมัครหรือล็อกอินที่ https://github.com
2. กดปุ่ม **+** มุมขวาบน → เลือก **New repository**
3. ตั้งชื่อโปรเจกต์ เช่น `risk-ai-chatbot` → เลือก Public หรือ Private ก็ได้ → กด **Create repository**
4. ในหน้า Repository ที่สร้างใหม่ กดลิงก์ **uploading an existing file**
5. ลากไฟล์และโฟลเดอร์ทั้งหมดใน `RiskAIchatbot` (`index.html`, `styles.css`, `app.js`, `manifest.json`, `package.json`, `vercel.json`, โฟลเดอร์ `api/`, โฟลเดอร์ `data/`) ไปวางลงในกรอบ
   - *หมายเหตุ:* หากลากโฟลเดอร์ไม่ได้ ให้กดลากไฟล์ทั้งหมด หรือใช้โปรแกรม **GitHub Desktop** (ดาวน์โหลดฟรีที่ desktop.github.com) เพื่อกด Publish ใน 1 คลิก
6. กดปุ่มสีเขียว **Commit changes**

### ขั้นที่ 3: Publish ขึ้น Vercel เพื่อให้เปิดบนมือถือได้
1. ไปที่ https://vercel.com → กด **Sign Up / Log In** ด้วยบัญชี **GitHub**
2. กด **Add New...** → เลือก **Project**
3. กด **Import** ที่โปรเจกต์ `risk-ai-chatbot`
4. เปิดหัวข้อ **Environment Variables** แล้วเพิ่มค่าดังนี้:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** *(วาง API Key ที่ก๊อปปี้มาจากขั้นที่ 1)*
   - กด **Add**
5. กดปุ่ม **Deploy** รอประมาณ 30–60 วินาที
6. เสร็จแล้วจะได้ลิงก์ `https://xxxx.vercel.app` นำไปเปิดบนมือถือ iOS / Android ได้ทันที!
   - *ทิปสำหรับมือถือ:* เปิดลิงก์บน Safari (iPhone) หรือ Chrome (Android) แล้วกด **Add to Home Screen** เพื่อใช้งานเต็มจอเหมือนแอปมือถือ

---

## โครงสร้างไฟล์ในโปรเจกต์
- `index.html` — โครงสร้างหน้าเว็บมือถือ 4 หน้า (หน้าแรก, แชท AI, แบบประเมินความเสี่ยง, คลังบริษัท คปภ.)
- `styles.css` — สไตล์และโทนสี Cream (`#FAF5ED`) / Navy (`#164275`) / Gold (`#F2D28B`)
- `app.js` — ระบบแชทแบบ Streaming, แบบประเมินความเสี่ยง 6 ข้อ, ค้นหาบริษัท คปภ., โหมดออฟไลน์
- `api/chat.js` — Vercel Serverless Function เชื่อมต่อ Gemini AI + ระบบ RAG ดึงข้อมูล คปภ. และรายชื่อบริษัททั้งหมด
- `api/health.js` — ตรวจสอบสถานะการเชื่อมต่อ API Key
- `data/oic-knowledge.json` — ฐานความรู้ คปภ. และรายชื่อบริษัทประกันชีวิต/วินาศภัยทั้งหมด
- `data/oic-knowledge-client.js` — ชุดข้อมูลฝั่งหน้าเว็บสำหรับคลังบริษัทและโหมดพรีวิวออฟไลน์
- `package.json` & `vercel.json` — ค่าตั้งต้นสำหรับ Deploy บน Vercel อัตโนมัติ
