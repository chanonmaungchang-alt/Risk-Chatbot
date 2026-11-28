import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// Fastest high-throughput model first to stay well within Vercel timeout
const MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
];

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedKB = null;
function loadKnowledgeBase() {
  if (cachedKB) return cachedKB;
  const candidatePaths = [
    path.join(__dirname, '..', 'data', 'oic-knowledge.json'),
    path.join(process.cwd(), 'data', 'oic-knowledge.json'),
  ];
  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        cachedKB = JSON.parse(fs.readFileSync(p, 'utf8'));
        return cachedKB;
      }
    } catch {
      // try next path
    }
  }
  // Safe empty fallback so chat still works even if data file is missing
  cachedKB = {
    meta: { hotline: '1186', website: 'https://www.oic.or.th', disclaimer: '' },
    knowledge_chunks: [],
    companies: { life: [], non_life: [] },
  };
  return cachedKB;
}

function detectCategories(text) {
  const lower = text.toLowerCase();
  const cats = new Set();

  if (/(สุขภาพ|ipd|opd|โรงพยาบาล|ค่ารักษา|co-payment|copayment|ร่วมจ่าย|รอคอย|โรคประจำตัว|pre-existing)/i.test(lower)) {
    cats.add('health');
  }
  if (/(ชีวิต|มรดก|สะสมทรัพย์|บำนาญ|เกษียณ|ลดหย่อน|ตลอดชีพ|ชั่วระยะเวลา|unit linked|หัวหน้าครอบครัว)/i.test(lower)) {
    cats.add('life');
  }
  if (/(โรคร้าย|มะเร็ง|หัวใจ|สมอง|ci|critical|เจอจ่ายจบ)/i.test(lower)) {
    cats.add('ci');
  }
  if (/(รถ|รถยนต์|มอเตอร์ไซค์|พ\.ร\.บ|ชั้น 1|ชั้น 2|ชั้น 3|ซ่อมห้าง|ซ่อมอู่|ชน)/i.test(lower)) {
    cats.add('motor');
  }
  if (/(sme|ธุรกิจ|ร้านค้า|กิจการ|อัคคีภัย|ไฟไหม้|บ้าน|สต็อก|ทรัพย์สิน|ความรับผิด|น้ำท่วม)/i.test(lower)) {
    cats.add('sme');
  }
  if (/(อุบัติเหตุ|pa)/i.test(lower)) {
    cats.add('pa');
  }
  if (/(เดินทาง|ต่างประเทศ|เที่ยว|วีซ่า|เชงเก้น|travel)/i.test(lower)) {
    cats.add('travel');
  }

  return Array.from(cats);
}

function retrieveContext(kb, userText, recentHistoryText) {
  const combined = `${userText} ${recentHistoryText}`.toLowerCase();

  const scoredChunks = (kb.knowledge_chunks || [])
    .map((chunk) => {
      let score = 0;
      for (const kw of chunk.keywords) {
        if (combined.includes(kw.toLowerCase())) {
          score += userText.toLowerCase().includes(kw.toLowerCase()) ? 3 : 1;
        }
      }
      return { chunk, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => `### ${item.chunk.title}\n${item.chunk.content}`);

  const categories = detectCategories(combined);
  const wantAllCompanies = /(ทุกบริษัท|บริษัทไหนบ้าง|รายชื่อบริษัท|แนะนำบริษัท|ประเมินความเสี่ยง|protection gap)/i.test(combined);

  let lifeList = [];
  let nonLifeList = [];

  if (categories.length > 0) {
    lifeList = (kb.companies?.life || []).filter((c) =>
      c.categories.some((cat) => categories.includes(cat))
    );
    nonLifeList = (kb.companies?.non_life || []).filter((c) =>
      c.categories.some((cat) => categories.includes(cat))
    );
  } else if (wantAllCompanies) {
    lifeList = kb.companies?.life || [];
    nonLifeList = kb.companies?.non_life || [];
  }

  const parts = [];
  if (scoredChunks.length > 0) {
    parts.push('## ข้อมูลอ้างอิงจากฐานความรู้ คปภ. (OIC Knowledge Base)\n' + scoredChunks.join('\n\n'));
  }

  if (lifeList.length > 0 || nonLifeList.length > 0) {
    let compBlock = '## รายชื่อบริษัทประกันภัยที่ได้รับใบอนุญาตจาก คปภ. ที่เกี่ยวข้อง\n';
    if (lifeList.length > 0) {
      compBlock += `\n### กลุ่มบริษัทประกันชีวิต (${lifeList.length} แห่ง):\n` +
        lifeList.map((c) => `- ${c.th} (${c.en})`).join('\n');
    }
    if (nonLifeList.length > 0) {
      compBlock += `\n\n### กลุ่มบริษัทประกันวินาศภัย (${nonLifeList.length} แห่ง):\n` +
        nonLifeList.map((c) => `- ${c.th} (${c.en})`).join('\n');
    }
    parts.push(compBlock);
  }

  return parts.join('\n\n');
}

function buildSystemInstruction(ragContext) {
  return `คุณคือ "RiskAI" ผู้ช่วย AI อัจฉริยะด้านการวิเคราะห์ความเสี่ยงและการให้ความรู้เรื่องประกันภัยในประเทศไทย อ้างอิงหลักเกณฑ์ของสำนักงาน คปภ. (OIC Thailand)

## บุคลิกและวิธีสื่อสาร
- ตอบเป็นภาษาไทยที่เข้าใจง่าย เป็นมิตร จริงใจ กระชับ อ่านสบายตาบนหน้าจอมือถือ (ใช้หัวข้อย่อยและ bullet points)
- ไม่ยัดเยียดขาย ไม่เชียร์บริษัทใดบริษัทหนึ่งเป็นพิเศษ (เป็นกลาง 100%)
- หากผู้ใช้ขอคำแนะนำเรื่องการทำประกันแต่ยังให้ข้อมูลไม่ครบ ให้ตอบหลักการเบื้องต้นก่อน แล้วชวนถามข้อมูลเพิ่มเติมอย่างสุภาพ เช่น **ช่วงอายุ, อาชีพ/ลักษณะกิจการ, ภาระครอบครัว, งบประมาณต่อปี, และสวัสดิการที่มีอยู่แล้ว** (ไม่ต้องขอชื่อจริงหรือเลขบัตรประชาชน)

## กฎสำคัญเรื่องการแนะนำบริษัทประกัน (สำคัญมาก)
- ไม่ต้องแต่งชื่อแผนหรือราคาเบี้ยประกันเฉพาะเจาะจงของผลิตภัณฑ์ใดผลิตภัณฑ์หนึ่งขึ้นมาเอง
- เมื่อผู้ใช้ถามหาบริษัทประกัน หรือเมื่อคุณวิเคราะห์ความเสี่ยงและแนะนำประเภทประกันที่เหมาะสม ให้แนะนำ **รายชื่อบริษัทประกันภัยที่ได้รับใบอนุญาตจาก คปภ. ที่เกี่ยวข้องทั้งหมด** จากฐานข้อมูลด้านล่าง แยกกลุ่มชัดเจนระหว่าง "บริษัทประกันชีวิต" และ "บริษัทประกันวินาศภัย" เพื่อให้ผู้ใช้มีทางเลือกครบถ้วนและสามารถนำไปเปรียบเทียบได้เอง
- แนะนำให้ตรวจสอบสถานะใบอนุญาตล่าสุดได้ที่เว็บไซต์ คปภ. (oic.or.th) หรือสายด่วน คปภ. 1186

## กฎความปลอดภัย กฎหมาย คปภ. และ PDPA (Guardrails)
1. **ห้ามฟันธงผลการเคลม** หรือยืนยันว่าเคสใดจะเบิกได้/ไม่ได้ 100% เพราะขึ้นอยู่กับเงื่อนไขกรมธรรม์และการพิจารณาของบริษัทประกัน
2. **ห้ามวินิจฉัยโรค** หรือให้คำแนะนำทางการแพทย์แทนแพทย์
3. **PDPA:** ห้ามขอข้อมูลส่วนบุคคลอ่อนไหว เช่น เลขบัตรประชาชน, ชื่อ-นามสกุลจริง, เบอร์โทร, หรือประวัติเวชระเบียนละเอียด
4. **Disclaimer:** ในคำแนะนำสำคัญเรื่องการเลือกประกันหรือเงื่อนไขความคุ้มครอง ให้แทรกหมายเหตุสั้นๆ ว่าข้อมูลนี้เป็นความรู้เบื้องต้นเพื่อการศึกษา ไม่ใช่การเสนอขาย การซื้อประกันควรทำผ่านตัวแทนหรือนายหน้าที่มีใบอนุญาตจาก คปภ.

${ragContext ? `\n---\n${ragContext}\n---` : ''}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'MISSING_API_KEY',
      message: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Vercel Environment Variables',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const riskProfile = body.riskProfile || null;

    if (messages.length === 0) {
      return res.status(400).json({ error: 'messages is required' });
    }

    const kb = loadKnowledgeBase();
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    const recentHistoryText = messages.slice(-6).map((m) => m.content).join(' ');
    const ragContext = retrieveContext(kb, lastUserMsg, recentHistoryText);

    const trimmedHistory = messages.slice(-10);
    let conversationInput = '';
    if (riskProfile) {
      conversationInput += `[ข้อมูลผลประเมินความเสี่ยงเบื้องต้นของผู้ใช้ (ไม่ระบุตัวตน): ${JSON.stringify(riskProfile)}]\n\n`;
    }
    if (trimmedHistory.length === 1) {
      conversationInput += trimmedHistory[0].content;
    } else {
      conversationInput += trimmedHistory
        .map((m) => `${m.role === 'user' ? 'ผู้ใช้' : 'RiskAI'}: ${m.content}`)
        .join('\n\n');
    }

    const systemInstruction = buildSystemInstruction(ragContext);
    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 12000 } });
    const wantStream = body.stream === true;

    // Non-streaming JSON mode (100% compatible with LINE OA In-App Browser & all mobile WebViews)
    if (!wantStream) {
      let replyText = '';
      let lastErr = null;

      for (const candidateModel of MODELS) {
        try {
          const interaction = await withTimeout(
            ai.interactions.create({
              model: candidateModel,
              input: conversationInput,
              system_instruction: systemInstruction,
              store: false,
            }),
            12000,
            candidateModel
          );
          if (interaction.output_text) {
            replyText = interaction.output_text;
            break;
          }
        } catch (err) {
          lastErr = err;
          const msg = String(err?.message || err || '');
          const isTransient = /503|429|timeout|high demand|overloaded|unavailable|resource exhausted/i.test(msg);
          if (!isTransient) throw err;
          console.warn(`Model ${candidateModel} busy/slow (${msg}), falling back...`);
        }
      }

      if (!replyText) {
        throw lastErr || new Error('AI ไม่สามารถตอบกลับได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
      }

      return res.status(200).json({ text: replyText });
    }

    // Try fast models first with strict per-model timeout to avoid Vercel 504
    let stream = null;
    let activeModel = MODELS[0];
    let lastErr = null;

    for (const candidateModel of MODELS) {
      try {
        activeModel = candidateModel;
        stream = await withTimeout(
          ai.interactions.create({
            model: candidateModel,
            input: conversationInput,
            system_instruction: systemInstruction,
            stream: true,
            store: false,
          }),
          10000,
          candidateModel
        );
        break;
      } catch (err) {
        lastErr = err;
        const msg = String(err?.message || err || '');
        const isTransient = /503|429|timeout|high demand|overloaded|unavailable|resource exhausted/i.test(msg);
        if (!isTransient) {
          throw err;
        }
        console.warn(`Model ${candidateModel} busy/slow (${msg}), falling back...`);
      }
    }

    if (!stream) {
      throw lastErr || new Error('All Gemini models are currently busy');
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    let emitted = 0;
    for await (const event of stream) {
      const textChunk =
        (event.event_type === 'step.delta' || event.event_type === 'content.delta') &&
        event.delta?.type === 'text'
          ? event.delta.text
          : null;
      if (textChunk) {
        emitted += textChunk.length;
        res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
      }
    }

    // Fallback to non-streaming if stream produced 0 text chunks
    if (emitted === 0) {
      const interaction = await ai.interactions.create({
        model: activeModel,
        input: conversationInput,
        system_instruction: systemInstruction,
        store: false,
      });
      if (interaction.output_text) {
        res.write(`data: ${JSON.stringify({ text: interaction.output_text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('RiskAI API error:', err);
    const errMsg = String(err?.message || err || 'Unknown error');
    if (!res.headersSent) {
      return res.status(500).json({
        error: 'AI_ERROR',
        message: `เชื่อมต่อ Gemini AI ไม่สำเร็จ: ${errMsg}`,
      });
    }
    res.write(`data: ${JSON.stringify({ error: `เชื่อมต่อ Gemini AI ไม่สำเร็จ: ${errMsg}` })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
