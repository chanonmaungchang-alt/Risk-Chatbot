// Client-side OIC Knowledge Base & Complete Company Directory
// Enables instant offline preview & directory search even without a local server
window.OIC_DATA = {
  meta: {
    source: "สำนักงานคณะกรรมการกำกับและส่งเสริมการประกอบธุรกิจประกันภัย (คปภ. / OIC Thailand)",
    hotline: "1186",
    website: "https://www.oic.or.th",
    disclaimer: "คำตอบจาก RiskAI เป็นข้อมูลเบื้องต้นเพื่อการศึกษาและวางแผนความเสี่ยงตามแนวทาง คปภ. เท่านั้น ไม่ใช่การเสนอขาย การรับประกัน หรือคำยืนยันการจ่ายสินไหมทดแทน การทำประกันควรทำผ่านตัวแทน/นายหน้าที่มีใบอนุญาต คปภ."
  },
  categoryLabels: {
    life: "ประกันชีวิต",
    health: "ประกันสุขภาพ",
    ci: "โรคร้ายแรง",
    motor: "ประกันรถยนต์",
    sme: "SME / อัคคีภัย / ทรัพย์สิน",
    pa: "อุบัติเหตุ (PA)",
    travel: "การเดินทาง"
  },
  knowledge_chunks: [
    {
      id: "waiting-period",
      title: "ระยะเวลารอคอย (Waiting Period)",
      keywords: ["ระยะเวลารอคอย", "waiting period", "30 วัน", "120 วัน", "เคลมได้เมื่อไหร่", "รอคอย"],
      category: "health",
      content: "ตามมาตรฐานประกันสุขภาพใหม่ (New Health Standard) ของ คปภ.:\n- **โรคทั่วไป:** มีระยะเวลารอคอย **30 วัน** นับจากวันเริ่มมีผลคุ้มครอง\n- **โรคเฉพาะ 8 กลุ่ม:** มีระยะเวลารอคอย **120 วัน** ได้แก่ เนื้องอก/ถุงน้ำ/มะเร็งทุกชนิด, ริดสีดวงทวาร, ไส้เลื่อนทุกชนิด, ต้อเนื้อ/ต้อกระจก, การตัดทอนซิล/อดีนอยด์, นิ่วทุกชนิด, เส้นเลือดขอดที่ขา, เยื่อบุโพรงมดลูกเจริญผิดที่\n- **อุบัติเหตุ:** คุ้มครองทันทีตั้งแต่วันที่กรมธรรม์มีผลบังคับ (ไม่มีระยะเวลารอคอย)"
    },
    {
      id: "pre-existing",
      title: "โรคที่เป็นมาก่อนการเอาประกันภัย (Pre-existing Condition)",
      keywords: ["โรคที่เป็นมาก่อน", "pre-existing", "โรคประจำตัว", "ประวัติสุขภาพ", "แถลงสุขภาพ", "ปกปิด"],
      category: "health",
      content: "**สภาพที่เป็นมาก่อน (Pre-existing Condition)** คือโรคเรื้อรังหรือการเจ็บป่วยที่ยังไม่หายขาดก่อนวันทำประกัน โดยทั่วไปกรมธรรม์จะ **ไม่คุ้มครอง** โรคที่เป็นมาก่อน เว้นแต่ผู้เอาประกันแถลงข้อเท็จจริงตามจริงและบริษัทตกลงรับประกัน (อาจมีเงื่อนไขเพิ่มเบี้ยหรือยกเว้นเฉพาะโรค)\n\n**ข้อควรระวัง:** ห้ามปกปิดประวัติสุขภาพ เพราะบริษัทมีสิทธิบอกล้างสัญญาได้ภายใน 2 ปี หรือปฏิเสธสินไหมตามหลักสุจริตอย่างยิ่ง"
    },
    {
      id: "copayment",
      title: "เงื่อนไขการร่วมจ่าย (Co-payment) ตามเกณฑ์ คปภ.",
      keywords: ["co-payment", "copayment", "โคเพย์เมนต์", "ร่วมจ่าย", "30%", "50%", "ป่วยเล็กน้อย", "เคลมบ่อย"],
      category: "health",
      content: "**Co-payment** ตามเกณฑ์มาตรฐานประกันสุขภาพ คปภ. (สำหรับกรมธรรม์ใหม่ตั้งแต่ 20 มี.ค. 2568):\n- ไม่ได้บังคับใช้ตั้งแต่ปีแรก แต่จะนำมาใช้ในปีต่ออายุหากเข้าเงื่อนไข เช่น:\n  1. เคลมป่วยเล็กน้อย (Simple Diseases) >= 3 ครั้ง/ปี และ Claim Ratio >= 200% → ร่วมจ่าย **30%** ในปีถัดไป\n  2. เคลมโรคทั่วไป (ไม่รวมโรคร้ายแรง/ผ่าตัดใหญ่) >= 3 ครั้ง/ปี และ Claim Ratio >= 400% → ร่วมจ่าย **30%**\n  3. เข้าเงื่อนไขทั้ง 2 ข้อ → ร่วมจ่ายสูงสุดไม่เกิน **50%**\n- หากปีถัดไปไม่เข้าเกณฑ์ดังกล่าว บริษัทจะปลดเงื่อนไข Co-payment ออกให้"
    },
    {
      id: "motor-insurance",
      title: "ประกันรถยนต์ พ.ร.บ. และภาคสมัครใจ (ชั้น 1, 2+, 3+, 2, 3)",
      keywords: ["ประกันรถ", "รถยนต์", "พ.ร.บ.", "ชั้น 1", "ชั้น 2+", "ชั้น 3+", "ชั้น 2", "ชั้น 3", "ซ่อมห้าง", "ซ่อมอู่"],
      category: "motor",
      content: "- **พ.ร.บ. (ภาคบังคับ):** กฎหมายบังคับทุกคัน คุ้มครองเฉพาะชีวิตและร่างกาย ไม่คุ้มครองตัวรถ\n- **ชั้น 1:** ครอบคลุมที่สุด รถเรา+คู่กรณี ชนไม่มีคู่กรณี สูญหาย ไฟไหม้ น้ำท่วม\n- **ชั้น 2+:** รถชนรถ (มีคู่กรณี) + สูญหาย/ไฟไหม้\n- **ชั้น 3+:** รถชนรถ (มีคู่กรณี) ไม่รวมสูญหาย/ไฟไหม้\n- **ชั้น 2:** คู่กรณี + รถเราสูญหาย/ไฟไหม้\n- **ชั้น 3:** คุ้มครองเฉพาะคู่กรณี"
    },
    {
      id: "sme-property",
      title: "ประกันธุรกิจ SME อัคคีภัย และทรัพย์สิน",
      keywords: ["sme", "ธุรกิจ", "ร้านค้า", "อัคคีภัย", "ไฟไหม้", "บ้าน", "ทรัพย์สิน", "สต็อก", "กิจการ"],
      category: "sme",
      content: "สำหรับเจ้าของกิจการ SME ควรพิจารณาความคุ้มครองหลัก 4 ด้าน:\n1. **ประกันอัคคีภัย / IAR:** คุ้มครองอาคาร สต็อกสินค้า เครื่องจักร จากไฟไหม้ น้ำท่วม พายุ\n2. **ประกันธุรกิจหยุดชะงัก (Business Interruption):** ชดเชยกำไรที่หายไประหว่างปิดซ่อม\n3. **ประกันความรับผิดต่อบุคคลภายนอก (Public Liability):** คุ้มครองลูกค้าบาดเจ็บในร้าน\n4. **ประกันอุบัติเหตุ/สุขภาพกลุ่ม:** สวัสดิการพนักงานและเจ้าของกิจการ"
    },
    {
      id: "oic-rights",
      title: "สิทธิผู้เอาประกันภัย Free Look 15 วัน และการร้องเรียน คปภ.",
      keywords: ["คปภ", "oic", "free look", "ยกเลิก", "15 วัน", "ร้องเรียน", "1186"],
      category: "oic_rules",
      content: "- **Free Look Period:** ยกเลิกกรมธรรม์ประกันชีวิตได้ภายใน **15 วัน** นับจากวันที่ได้รับกรมธรรม์ (ขายทางโทรศัพท์ 30 วัน)\n- **ตรวจสอบใบอนุญาต:** เช็คชื่อตัวแทน/นายหน้า และบริษัทประกันที่ได้รับอนุญาตได้ที่ **oic.or.th**\n- **สายด่วน คปภ.:** โทร **1186** หากมีข้อพิพาทหรือต้องการคำปรึกษาเรื่องสินไหม"
    }
  ],
  companies: {
    life: [
      { th: "บมจ. เอไอเอ (ประเทศไทย)", en: "AIA Thailand", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. เมืองไทยประกันชีวิต", en: "Muang Thai Life Assurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ไทยประกันชีวิต", en: "Thai Life Insurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. กรุงไทย-แอกซ่า ประกันชีวิต", en: "Krungthai-AXA Life Insurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. อลิอันซ์ อยุธยา ประกันชีวิต", en: "Allianz Ayudhya Assurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. กรุงเทพประกันชีวิต", en: "Bangkok Life Assurance (BLA)", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. เอฟดับบลิวดี ประกันชีวิต", en: "FWD Life Insurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ไทยสมุทรประกันชีวิต", en: "Ocean Life Insurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. พรูเด็นเชียล ประกันชีวิต (ประเทศไทย)", en: "Prudential Life Assurance Thailand", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ชับบ์ ไลฟ์ แอสชัวรันซ์", en: "Chubb Life Assurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. โตเกียวมารีนประกันชีวิต (ประเทศไทย)", en: "Tokio Marine Life Insurance Thailand", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ซัมซุง ประกันชีวิต (ประเทศไทย)", en: "Samsung Life Insurance Thailand", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. เจนเนอราลี่ ประกันชีวิต (ไทยแลนด์)", en: "Generali Life Assurance Thailand", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ทิพยประกันชีวิต", en: "Dhipaya Life Assurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. ฟิลลิปประกันชีวิต", en: "Phillip Life Assurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. แรบบิท ประกันชีวิต", en: "Rabbit Life Insurance", categories: ["life", "health", "ci", "pa"] },
      { th: "บมจ. เอ็ม บี เค ไลฟ์ ประกันชีวิต", en: "MBK Life Assurance", categories: ["life", "health", "ci"] },
      { th: "บมจ. ไทยคาร์ดิฟ ประกันชีวิต", en: "Thai Cardif Life Assurance", categories: ["life", "ci"] },
      { th: "บมจ. สหประกันชีวิต", en: "Saha Life Insurance", categories: ["life", "pa"] },
      { th: "บมจ. เคดับบลิวไอ ประกันชีวิต", en: "KWI Life Insurance", categories: ["life", "health", "ci"] }
    ],
    non_life: [
      { th: "บมจ. วิริยะประกันภัย", en: "Viriyah Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. ทิพยประกันภัย", en: "Dhipaya Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. กรุงเทพประกันภัย", en: "Bangkok Insurance (BKI)", categories: ["motor", "health", "pa", "sme", "travel", "ci"] },
      { th: "บมจ. เมืองไทยประกันภัย", en: "Muang Thai Insurance (MTI)", categories: ["motor", "health", "pa", "sme", "travel", "ci"] },
      { th: "บมจ. ธนชาตประกันภัย", en: "Thanachart Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. แอกซ่าประกันภัย", en: "AXA Insurance Thailand", categories: ["motor", "health", "pa", "sme", "travel", "ci"] },
      { th: "บมจ. อลิอันซ์ อยุธยา ประกันภัย", en: "Allianz Ayudhya General Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. คุ้มภัยโตเกียวมารีนประกันภัย (ประเทศไทย)", en: "Tokio Marine Safety Insurance Thailand", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. มิตซุย สุมิโตโม อินชัวรันซ์ สาขาประเทศไทย", en: "MSIG Insurance Thailand", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. ชับบ์สามัคคีประกันภัย", en: "Chubb Samaggi Insurance", categories: ["motor", "health", "pa", "sme", "travel", "ci"] },
      { th: "บมจ. ซมโปะ ประกันภัย (ประเทศไทย)", en: "Sompo Insurance Thailand", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. แอลเอ็มจี ประกันภัย", en: "LMG Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. ไทยวิวัฒน์ประกันภัย", en: "Thaivivat Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. เออร์โกประกันภัย (ประเทศไทย)", en: "ERGO Insurance (Thailand)", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. เทเวศประกันภัย", en: "Deves Insurance", categories: ["motor", "pa", "sme", "travel"] },
      { th: "บมจ. ไทยเศรษฐกิจประกันภัย", en: "Thai Setakij Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. ไทยไพบูลย์ประกันภัย", en: "Thai Paiboon Insurance", categories: ["motor", "pa", "sme", "travel"] },
      { th: "บมจ. นวกิจประกันภัย", en: "Navakij Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. นิวอินเดีย แอสชัวรันซ์", en: "The New India Assurance", categories: ["motor", "sme"] },
      { th: "บมจ. แปซิฟิค ครอส ประกันสุขภาพ", en: "Pacific Cross Health Insurance", categories: ["health", "pa", "travel"] },
      { th: "บมจ. ฟอลคอนประกันภัย", en: "Falcon Insurance", categories: ["motor", "health", "pa", "sme", "travel", "ci"] },
      { th: "บมจ. มิตรแท้ประกันภัย", en: "Mittare Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. รู้ใจประกันภัย", en: "Roojai Insurance", categories: ["motor", "health", "pa", "ci", "travel"] },
      { th: "บมจ. สหมงคลประกันภัย", en: "Sahamongkol Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. สินทรัพย์ประกันภัย", en: "Asset Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. อินทรประกันภัย", en: "Indara Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. เอไอจี ประกันภัย (ประเทศไทย)", en: "AIG Insurance Thailand", categories: ["motor", "pa", "sme", "travel"] },
      { th: "บมจ. เจนเนอราลี่ ประกันภัย (ไทยแลนด์)", en: "Generali Insurance Thailand", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. เคดับบลิวไอ ประกันภัย", en: "KWI Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. เจมาร์ท ประกันภัย", en: "Jaymart Insurance", categories: ["motor", "health", "pa", "sme", "travel"] },
      { th: "บมจ. ซันเดย์ ประกันภัย (ประเทศไทย)", en: "Sunday Insurance Thailand", categories: ["motor", "health", "pa", "travel", "sme"] },
      { th: "บมจ. กลางคุ้มครองผู้ประสบภัยจากรถ", en: "Road Accident Victims Protection (พ.ร.บ.)", categories: ["motor"] },
      { th: "บมจ. คิวบีอี ประกันภัย (ประเทศไทย)", en: "QBE Insurance Thailand", categories: ["sme", "pa", "travel"] },
      { th: "บมจ. จรัญประกันภัย", en: "Charan Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. โคฟาส ประกันภัย (ประกันสินเชื่อการค้า)", en: "Coface Thailand", categories: ["sme"] },
      { th: "บมจ. ทูนประกันภัย", en: "Tune Protect Thailand", categories: ["health", "pa", "travel", "ci", "sme"] },
      { th: "บมจ. นำสินประกันภัย", en: "Nam Seng Insurance", categories: ["motor", "pa", "sme"] },
      { th: "บมจ. พุทธธรรมประกันภัย", en: "Buddhadhamma Insurance", categories: ["motor", "pa", "sme"] }
    ]
  }
};
