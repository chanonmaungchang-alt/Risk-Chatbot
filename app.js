/* ============================================================
   RiskAI — Client Application Logic
   - Mobile-first view routing
   - Streaming Gemini AI Chat (/api/chat) + Smart Offline OIC Fallback
   - 6-Step Risk & Protection Gap Assessment
   - Searchable OIC-Licensed Insurance Companies Directory
   ============================================================ */

(function () {
  const OIC = window.OIC_DATA;
  const QA_LIST = window.QA_DATA || [];

  const state = {
    currentView: 'home',
    aiConnected: false,
    isStreaming: false,
    messages: [],
    riskProfile: null,
    quizStep: 0,
    quizAnswers: {},
    qaCategory: 'ทั้งหมด',
    qaSearch: '',
  };

  // DOM References
  const views = {
    home: document.getElementById('view-home'),
    chat: document.getElementById('view-chat'),
    risk: document.getElementById('view-risk'),
  };
  const qaSearchInput = document.getElementById('qa-search');
  const qaFiltersEl = document.getElementById('qa-filters');
  const qaCountEl = document.getElementById('qa-count');
  const qaListEl = document.getElementById('qa-list');
  const chatMessagesEl = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send-btn');
  const aiStatusDot = document.getElementById('ai-status-dot');
  const aiStatusText = document.getElementById('ai-status-text');
  const disclaimerBar = document.getElementById('chat-disclaimer-bar');
  const quizContainer = document.getElementById('quiz-container');
  const quizProgressFill = document.getElementById('quiz-progress-fill');

  // ============================================================
  // 1. NAVIGATION
  // ============================================================
  function switchView(target) {
    if (!views[target]) return;
    state.currentView = target;

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('active', key === target);
    });

    if (target === 'chat') {
      scrollToBottom();
    } else if (target === 'risk') {
      renderQuiz();
    }
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => switchView(el.dataset.nav));
  });

  // ============================================================
  // 2. HEALTH CHECK (Detect Vercel Live Gemini AI vs Local Preview)
  // ============================================================
  async function checkBackendHealth() {
    if (window.location.protocol === 'file:') {
      setAIStatus(false, 'โหมดพรีวิวออฟไลน์ (ฐานความรู้ คปภ.)');
      return;
    }
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('health check failed');
      const data = await res.json();
      if (data.aiConnected) {
        setAIStatus(true, 'Gemini AI พร้อมใช้งาน');
      } else {
        setAIStatus(false, 'ยังไม่ได้ใส่ GEMINI_API_KEY (โหมดฐานความรู้)');
      }
    } catch {
      setAIStatus(false, 'โหมดพรีวิวออฟไลน์ (ฐานความรู้ คปภ.)');
    }
  }

  function setAIStatus(connected, label) {
    state.aiConnected = connected;
    if (aiStatusDot) aiStatusDot.classList.toggle('offline', !connected);
    if (aiStatusText) aiStatusText.textContent = label;
  }

  // ============================================================
  // 3. SAFE MARKDOWN RENDERER
  // ============================================================
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMarkdown(md) {
    const escaped = escapeHtml(md || '');
    const lines = escaped.split('\n');
    let html = '';
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) { html += '</ul>'; inUl = false; }
      if (inOl) { html += '</ol>'; inOl = false; }
    };

    const formatInline = (text) =>
      text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeLists();
        continue;
      }
      if (line.startsWith('### ')) {
        closeLists();
        html += `<h4>${formatInline(line.slice(4))}</h4>`;
      } else if (line.startsWith('## ')) {
        closeLists();
        html += `<h3>${formatInline(line.slice(3))}</h3>`;
      } else if (/^[-*•]\s+/.test(line)) {
        if (inOl) { html += '</ol>'; inOl = false; }
        if (!inUl) { html += '<ul>'; inUl = true; }
        html += `<li>${formatInline(line.replace(/^[-*•]\s+/, ''))}</li>`;
      } else if (/^\d+\.\s+/.test(line)) {
        if (inUl) { html += '</ul>'; inUl = false; }
        if (!inOl) { html += '<ol>'; inOl = true; }
        html += `<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`;
      } else {
        closeLists();
        html += `<p>${formatInline(line)}</p>`;
      }
    }
    closeLists();
    return html || '<p></p>';
  }

  // ============================================================
  // 4. CHAT ENGINE (Streaming SSE + Smart Offline Fallback)
  // ============================================================
  function initChat() {
    state.messages = [
      {
        role: 'assistant',
        content:
          'สวัสดีครับ! ผม **RiskAI** ผู้ช่วยวิเคราะห์ความเสี่ยงและให้ความรู้ประกันภัยตามเกณฑ์ **คปภ. (OIC)**\n\nคุณสามารถถามได้ทุกเรื่อง เช่น:\n- อธิบายคำศัพท์ยากๆ อย่าง **Co-payment**, **ระยะเวลารอคอย 30/120 วัน**, **โรคที่เป็นมาก่อน**\n- ประเมินความเสี่ยงและแนะนำประเภทประกันที่เหมาะกับคุณ\n- ขอดู **รายชื่อบริษัทประกันที่ได้รับใบอนุญาตจาก คปภ. ที่เกี่ยวข้องทั้งหมด** แบบเป็นกลาง\n\nอยากเริ่มจากเรื่องไหน หรือจิ้มคำถามแนะนำด้านล่างได้เลยครับ!',
      },
    ];
    renderAllMessages();
  }

  function renderAllMessages() {
    chatMessagesEl.innerHTML = '';
    state.messages.forEach((msg) => appendMessageBubble(msg.role, msg.content));
    scrollToBottom();
  }

  function appendMessageBubble(role, content, isTyping = false) {
    const row = document.createElement('div');
    row.className = `msg-row ${role === 'user' ? 'user' : 'bot'}`;

    if (role !== 'user') {
      const avatar = document.createElement('div');
      avatar.className = 'msg-avatar';
      avatar.innerHTML = '<img src="assets/mascot.png" alt="AI" />';
      row.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    if (isTyping) {
      bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    } else if (role === 'user') {
      bubble.textContent = content;
    } else {
      bubble.innerHTML = renderMarkdown(content);
    }

    row.appendChild(bubble);
    chatMessagesEl.appendChild(row);
    scrollToBottom();
    return bubble;
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    });
  }

  function buildOfflineResponse(userText) {
    const lower = userText.toLowerCase();
    const parts = [];

    // 1. Match OIC knowledge chunks
    const matched = OIC.knowledge_chunks.filter((chunk) =>
      chunk.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );

    if (matched.length > 0) {
      matched.slice(0, 2).forEach((chunk) => {
        parts.push(`### ${chunk.title}\n${chunk.content}`);
      });
    }

    // 2. Detect categories for OIC company recommendations
    const cats = [];
    if (/(สุขภาพ|ipd|opd|ร่วมจ่าย|co-payment|รอคอย|โรคประจำตัว)/i.test(lower)) cats.push('health');
    if (/(ชีวิต|มรดก|สะสมทรัพย์|บำนาญ|เกษียณ|ลดหย่อน)/i.test(lower)) cats.push('life');
    if (/(โรคร้าย|มะเร็ง|ci|หัวใจ)/i.test(lower)) cats.push('ci');
    if (/(รถ|พ\.ร\.บ|ชั้น 1|ชั้น 2|ชั้น 3)/i.test(lower)) cats.push('motor');
    if (/(sme|ธุรกิจ|ร้านค้า|อัคคีภัย|ไฟไหม้|บ้าน|ทรัพย์สิน)/i.test(lower)) cats.push('sme');
    if (/(อุบัติเหตุ|pa)/i.test(lower)) cats.push('pa');
    if (/(เดินทาง|ต่างประเทศ|เที่ยว)/i.test(lower)) cats.push('travel');

    const askCompanies = /(บริษัท|แนะนำ|ประเมิน|ทำประกัน|ไหนดี|ไหนบ้าง)/i.test(lower);

    if (cats.length > 0 || askCompanies) {
      const targetCats = cats.length > 0 ? cats : ['health', 'life'];
      const lifeList = OIC.companies.life.filter((c) =>
        c.categories.some((cat) => targetCats.includes(cat))
      );
      const nonLifeList = OIC.companies.non_life.filter((c) =>
        c.categories.some((cat) => targetCats.includes(cat))
      );

      if (lifeList.length > 0) {
        parts.push(
          `### บริษัทประกันชีวิตที่เกี่ยวข้องตามทะเบียน คปภ. (${lifeList.length} แห่ง)\n` +
            lifeList.map((c) => `- ${c.th}`).join('\n')
        );
      }
      if (nonLifeList.length > 0) {
        parts.push(
          `### บริษัทประกันวินาศภัยที่เกี่ยวข้องตามทะเบียน คปภ. (${nonLifeList.length} แห่ง)\n` +
            nonLifeList.map((c) => `- ${c.th}`).join('\n')
        );
      }
    }

    if (parts.length === 0) {
      parts.push(
        'ตอนนี้ระบบทำงานใน **โหมดพรีวิวออฟไลน์** (ยังไม่ได้เชื่อมต่อ Gemini API Key บน Vercel)\n\nเพื่อให้ผมวิเคราะห์ความเสี่ยงได้แม่นยำขึ้น ลองบอกข้อมูลเบื้องต้น เช่น **ช่วงอายุ, อาชีพ/ธุรกิจ, สวัสดิการที่มีอยู่แล้ว และงบประมาณต่อปี** หรือกดปุ่มคำถามแนะนำด้านล่าง เช่น Co-payment, ระยะเวลารอคอย, ประกันรถยนต์, ประกัน SME ได้เลยครับ!'
      );
    }

    parts.push(
      `---\n*หมายเหตุ คปภ.: ${OIC.meta.disclaimer} (สายด่วน คปภ. 1186)*`
    );

    return parts.join('\n\n');
  }

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || state.isStreaming) return;

    state.isStreaming = true;
    chatSendBtn.disabled = true;
    chatInput.value = '';
    chatInput.style.height = 'auto';

    state.messages.push({ role: 'user', content: trimmed });
    appendMessageBubble('user', trimmed);

    const botBubble = appendMessageBubble('assistant', '', true);

    // Only use offline fallback when opened directly as a local file://
    if (window.location.protocol === 'file:') {
      await new Promise((r) => setTimeout(r, 450));
      const reply = buildOfflineResponse(trimmed);
      botBubble.innerHTML = renderMarkdown(reply);
      state.messages.push({ role: 'assistant', content: reply });
      state.isStreaming = false;
      chatSendBtn.disabled = false;
      scrollToBottom();
      return;
    }

    let fullText = '';
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: state.messages.slice(-10),
          riskProfile: state.riskProfile,
        }),
      });

      if (!response.ok || !response.body) {
        let serverMsg = `HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson?.message) serverMsg = errJson.message;
        } catch {
          // ignore
        }
        throw new Error(serverMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.text) {
              fullText += parsed.text;
              botBubble.innerHTML = renderMarkdown(fullText);
              scrollToBottom();
            } else if (parsed.error) {
              fullText += `\n\n${parsed.error}`;
              botBubble.innerHTML = renderMarkdown(fullText);
            }
          } catch {
            // ignore malformed partial JSON
          }
        }
      }

      if (!fullText) {
        fullText = 'ขออภัยครับ ระบบไม่ได้รับข้อความตอบกลับจาก Gemini AI กรุณาลองส่งใหม่อีกครั้งครับ';
        botBubble.innerHTML = renderMarkdown(fullText);
      }
      state.messages.push({ role: 'assistant', content: fullText });
    } catch (err) {
      console.error('Chat error:', err);
      const errReply = `**ไม่สามารถเชื่อมต่อ Gemini AI ได้ในขณะนี้**\n\nรายละเอียด: \`${err.message}\`\n\nกรุณาตรวจสอบว่า \`GEMINI_API_KEY\` ใน Vercel ถูกต้องและยังมีโควต้าใช้งาน หรือลองส่งข้อความใหม่อีกครั้งครับ`;
      botBubble.innerHTML = renderMarkdown(errReply);
      state.messages.push({ role: 'assistant', content: errReply });
    } finally {
      state.isStreaming = false;
      chatSendBtn.disabled = false;
      scrollToBottom();
    }
  }

  // Chat Event Listeners
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(chatInput.value);
  });

  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 110) + 'px';
  });

  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(chatInput.value);
    }
  });

  document.querySelectorAll('.quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      sendMessage(chip.dataset.prompt);
    });
  });

  document.getElementById('btn-clear-chat').addEventListener('click', () => {
    if (!state.isStreaming) initChat();
  });

  document.getElementById('btn-close-disclaimer').addEventListener('click', () => {
    disclaimerBar.style.display = 'none';
  });

  // ============================================================
  // 5. RISK & PROTECTION GAP ASSESSMENT (6 QUESTIONS)
  // ============================================================
  const QUIZ_QUESTIONS = [
    {
      key: 'age',
      question: 'ช่วงอายุของคุณตอนนี้?',
      options: [
        { label: 'ต่ำกว่า 30 ปี (วัยเริ่มต้นทำงาน)', value: 'ต่ำกว่า 30 ปี', score: 1 },
        { label: '30 – 45 ปี (วัยสร้างครอบครัว / สร้างกิจการ)', value: '30-45 ปี', score: 2 },
        { label: '46 – 60 ปี (วัยเตรียมเกษียณ)', value: '46-60 ปี', score: 3 },
        { label: 'มากกว่า 60 ปี (วัยเกษียณ)', value: 'มากกว่า 60 ปี', score: 3 },
      ],
    },
    {
      key: 'occupation',
      question: 'ลักษณะอาชีพหรือรายได้หลักของคุณ?',
      options: [
        { label: 'พนักงานประจำ (มีสวัสดิการบริษัท)', value: 'พนักงานประจำ', score: 1, tag: 'health' },
        { label: 'เจ้าของกิจการ SME / ค้าขาย (มีหน้าร้านหรือสต็อก)', value: 'เจ้าของกิจการ SME', score: 3, tag: 'sme' },
        { label: 'ฟรีแลนซ์ / อาชีพอิสระ (หยุดงาน = ขาดรายได้)', value: 'ฟรีแลนซ์/อาชีพอิสระ', score: 3, tag: 'ci' },
        { label: 'ข้าราชการ / รัฐวิสาหกิจ', value: 'ข้าราชการ/รัฐวิสาหกิจ', score: 1, tag: 'life' },
      ],
    },
    {
      key: 'dependents',
      question: 'มีคนในครอบครัวที่ต้องพึ่งพารายได้ของคุณไหม?',
      options: [
        { label: 'ไม่มี (ดูแลตัวเองเป็นหลัก)', value: 'ไม่มีภาระผู้พึ่งพา', score: 1 },
        { label: 'มีพ่อแม่ หรือคู่สมรสที่ต้องดูแล', value: 'ดูแลพ่อแม่/คู่สมรส', score: 2, tag: 'life' },
        { label: 'มีลูกเล็ก และ/หรือมีหนี้บ้าน-หนี้ธุรกิจ', value: 'มีลูกและหนี้สิน', score: 3, tag: 'life' },
      ],
    },
    {
      key: 'welfare',
      question: 'ตอนนี้คุณมีประกันสุขภาพหรือสวัสดิการอะไรอยู่แล้วบ้าง?',
      options: [
        { label: 'มีแค่บัตรทอง / ประกันสังคม', value: 'มีเฉพาะประกันสังคม/บัตรทอง', score: 3, tag: 'health' },
        { label: 'มีประกันกลุ่มของบริษัท (วงเงินจำกัด)', value: 'มีประกันกลุ่มบริษัท', score: 2, tag: 'health' },
        { label: 'มีประกันสุขภาพส่วนตัวอยู่แล้ว', value: 'มีประกันสุขภาพส่วนตัวแล้ว', score: 1 },
      ],
    },
    {
      key: 'assets',
      question: 'คุณมีรถยนต์ บ้าน หรือทรัพย์สินสำคัญที่ต้องคุ้มครองไหม?',
      options: [
        { label: 'มีรถยนต์ใช้งานประจำ', value: 'มีรถยนต์', score: 2, tag: 'motor' },
        { label: 'มีทั้งรถยนต์ และบ้าน/ร้านค้า/สต็อกสินค้า', value: 'มีรถยนต์และบ้าน/ร้านค้า', score: 3, tag: 'sme' },
        { label: 'ยังไม่มีรถยนต์หรืออสังหาริมทรัพย์', value: 'ไม่มีทรัพย์สินใหญ่', score: 1 },
      ],
    },
    {
      key: 'budget',
      question: 'งบประมาณสำหรับวางแผนประกันภัยต่อปี (โดยประมาณ)?',
      options: [
        { label: 'ไม่เกิน 15,000 บาท/ปี', value: 'ไม่เกิน 15,000 บาท/ปี', score: 1 },
        { label: '15,000 – 40,000 บาท/ปี', value: '15,000-40,000 บาท/ปี', score: 1 },
        { label: '40,000 – 100,000 บาท/ปี', value: '40,000-100,000 บาท/ปี', score: 1 },
        { label: 'มากกว่า 100,000 บาท/ปี', value: 'มากกว่า 100,000 บาท/ปี', score: 1 },
      ],
    },
  ];

  function renderQuiz() {
    if (state.quizStep >= QUIZ_QUESTIONS.length) {
      renderQuizResult();
      return;
    }

    const q = QUIZ_QUESTIONS[state.quizStep];
    const pct = ((state.quizStep + 1) / QUIZ_QUESTIONS.length) * 100;
    quizProgressFill.style.width = `${pct}%`;

    quizContainer.innerHTML = `
      <span class="quiz-step-label">ข้อที่ ${state.quizStep + 1} / ${QUIZ_QUESTIONS.length}</span>
      <h2 class="quiz-question">${q.question}</h2>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt, idx) =>
              `<button type="button" class="quiz-opt" data-opt="${idx}">${opt.label}</button>`
          )
          .join('')}
      </div>
    `;

    quizContainer.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = q.options[Number(btn.dataset.opt)];
        state.quizAnswers[q.key] = opt;
        state.quizStep += 1;
        renderQuiz();
      });
    });
  }

  function renderQuizResult() {
    quizProgressFill.style.width = '100%';
    const answers = state.quizAnswers;
    const totalScore = Object.values(answers).reduce((sum, a) => sum + (a.score || 0), 0);

    let level = { code: 'medium', label: 'ความเสี่ยงระดับปานกลาง (มีช่องว่างความคุ้มครอง)' };
    if (totalScore >= 13) {
      level = { code: 'high', label: 'ความเสี่ยงระดับสูง (ควรปิด Protection Gap เร่งด่วน)' };
    } else if (totalScore <= 8) {
      level = { code: 'low', label: 'ความเสี่ยงระดับเริ่มต้น (วางแผนป้องกันล่วงหน้าได้ดี)' };
    }

    const priorities = [];
    if (answers.welfare?.score >= 2) {
      priorities.push({
        cat: 'health',
        title: '1. ประกันสุขภาพมาตรฐานใหม่ (IPD / เหมาจ่าย)',
        desc: 'ปิดความเสี่ยงค่ารักษาพยาบาลก้อนใหญ่ที่เกินสิทธิ์ประกันสังคมหรือประกันกลุ่ม',
      });
    }
    if (answers.dependents?.score >= 2) {
      priorities.push({
        cat: 'life',
        title: '2. ประกันชีวิต (คุ้มครองรายได้และภาระหนี้)',
        desc: 'ปกป้องครอบครัวและภาระหนี้สินหากเกิดเหตุไม่คาดฝันกับหัวหน้าครอบครัว',
      });
    }
    if (answers.occupation?.tag === 'sme' || answers.assets?.tag === 'sme') {
      priorities.push({
        cat: 'sme',
        title: '3. ประกันธุรกิจ SME / อัคคีภัย / ทรัพย์สิน',
        desc: 'คุ้มครองอาคาร สต็อกสินค้า ความรับผิดต่อบุคคลภายนอก และธุรกิจหยุดชะงัก',
      });
    }
    if (answers.occupation?.tag === 'ci' || answers.age?.score >= 2) {
      priorities.push({
        cat: 'ci',
        title: 'ประกันโรคร้ายแรง (Critical Illness)',
        desc: 'รับเงินก้อนชดเชยรายได้ที่หายไประหว่างพักรักษาตัวจากโรคร้ายแรง',
      });
    }
    if (answers.assets?.tag === 'motor' || answers.assets?.tag === 'sme') {
      priorities.push({
        cat: 'motor',
        title: 'ประกันรถยนต์ภาคสมัครใจ + พ.ร.บ.',
        desc: 'คุ้มครองความเสียหายต่อรถยนต์และคู่กรณี ลดความเสี่ยงค่าซ่อมฉุกเฉิน',
      });
    }
    if (priorities.length === 0) {
      priorities.push({
        cat: 'health',
        title: 'ประกันสุขภาพ + อุบัติเหตุส่วนบุคคล (PA)',
        desc: 'พื้นฐานสำคัญเพื่อป้องกันค่าใช้จ่ายฉุกเฉินที่ไม่คาดคิด',
      });
    }

    state.riskProfile = {
      riskLevel: level.label,
      age: answers.age?.value,
      occupation: answers.occupation?.value,
      dependents: answers.dependents?.value,
      welfare: answers.welfare?.value,
      assets: answers.assets?.value,
      budget: answers.budget?.value,
      recommendedCategories: priorities.map((p) => p.title),
    };

    quizContainer.innerHTML = `
      <span class="result-badge ${level.code}">${level.label}</span>
      <h2 class="quiz-question">สรุป Protection Gap ที่ควรปิดก่อน</h2>
      <div class="priority-list">
        ${priorities
          .map(
            (p) => `
          <div class="priority-item">
            <strong>${p.title}</strong>
            <span>${p.desc}</span>
          </div>`
          )
          .join('')}
      </div>
      <div class="action-stack" style="margin-top: 14px;">
        <button type="button" id="btn-send-risk-to-ai" class="nb-btn nb-btn-navy">
          <span class="nb-icon-box nb-icon-gold" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </span>
          <span class="nb-btn-text">
            <span class="nb-btn-title">ให้ RiskAI วิเคราะห์และแนะนำบริษัททั้งหมด</span>
            <span class="nb-btn-desc">ส่งผลประเมินนี้เข้าแชท AI เพื่อดูรายชื่อบริษัท คปภ. ครบทุกแห่ง</span>
          </span>
        </button>
        <button type="button" id="btn-retake-quiz" class="nb-btn nb-btn-white" style="justify-content:center; padding: 12px;">
          <span class="nb-btn-title" style="font-size:14px;">ทำแบบประเมินใหม่อีกครั้ง</span>
        </button>
      </div>
    `;

    document.getElementById('btn-send-risk-to-ai').addEventListener('click', () => {
      const prompt = `ฉันเพิ่งทำแบบประเมินความเสี่ยงเสร็จ ข้อมูลเบื้องต้นคือ: ช่วงอายุ ${state.riskProfile.age}, อาชีพ ${state.riskProfile.occupation}, ภาระครอบครัว ${state.riskProfile.dependents}, สวัสดิการเดิม ${state.riskProfile.welfare}, ทรัพย์สิน ${state.riskProfile.assets}, งบประมาณ ${state.riskProfile.budget} ช่วยวิเคราะห์ความเสี่ยง เรียงลำดับประกันที่ควรทำ และแนะนำรายชื่อบริษัทประกันภัยที่ได้รับอนุญาตจาก คปภ. ที่เกี่ยวข้องทั้งหมดให้หน่อย`;
      switchView('chat');
      sendMessage(prompt);
    });

    document.getElementById('btn-retake-quiz').addEventListener('click', () => {
      state.quizStep = 0;
      state.quizAnswers = {};
      renderQuiz();
    });
  }

  // ============================================================
  // 6. HOME Q&A RENDERING, SEARCH & FILTER
  // ============================================================
  function renderQA() {
    if (!qaListEl) return;
    const q = state.qaSearch.trim().toLowerCase();
    const cat = state.qaCategory;

    const filtered = QA_LIST.filter((item) => {
      const matchCat = cat === 'ทั้งหมด' || item.category === cat;
      const matchText =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchText;
    });

    if (qaCountEl) {
      qaCountEl.textContent = `แสดง ${filtered.length} จาก ${QA_LIST.length} คำถาม`;
    }

    if (filtered.length === 0) {
      qaListEl.innerHTML =
        '<div class="qa-disclaimer">ไม่พบคำถามที่ตรงกับคำค้นหา ลองกดที่ไอคอนมาสคอตเพื่อถาม AI โดยตรงได้เลยครับ!</div>';
      return;
    }

    qaListEl.innerHTML = filtered
      .map(
        (item) => `
      <article class="qa-card">
        <button type="button" class="qa-trigger" aria-expanded="false">
          <span class="qa-badge">${escapeHtml(item.id)}</span>
          <span class="qa-q-text">${escapeHtml(item.question)}</span>
          <svg class="qa-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </button>
        <div class="qa-answer-wrap">
          <p class="qa-answer-text">${escapeHtml(item.answer)}</p>
          <button type="button" class="qa-ask-ai-btn" data-ask="${escapeHtml(item.question)}">
            <span>ถาม AI เพิ่มเติมเรื่องนี้</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/>
              <path d="M12 5l7 7-7 7"/>
            </svg>
          </button>
        </div>
      </article>`
      )
      .join('');

    qaListEl.querySelectorAll('.qa-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.qa-card');
        const isOpen = card.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });

    qaListEl.querySelectorAll('.qa-ask-ai-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qText = btn.dataset.ask;
        switchView('chat');
        sendMessage(`ขอข้อมูลเพิ่มเติมและช่วยแนะนำบริษัทประกันภัย คปภ. ที่เกี่ยวข้องกับคำถามนี้หน่อย: "${qText}"`);
      });
    });
  }

  if (qaSearchInput) {
    qaSearchInput.addEventListener('input', (e) => {
      state.qaSearch = e.target.value;
      renderQA();
    });
  }

  if (qaFiltersEl) {
    qaFiltersEl.querySelectorAll('.qa-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        qaFiltersEl.querySelectorAll('.qa-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.qaCategory = pill.dataset.cat;
        renderQA();
      });
    });
  }

  // ============================================================
  // INIT
  // ============================================================
  renderQA();
  initChat();
  checkBackendHealth();
})();
