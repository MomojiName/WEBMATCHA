package commands

import (
	"net/http"
	"webmatcha/backend/shared"
)

// Command represents a MatchaV2 Discord Bot command with formatting and category tags
type Command struct {
	Name        string `json:"name"`
	Format      string `json:"format"`
	Description string `json:"description"`
	Category    string `json:"category"`
}

type Handler struct {
	commands []Command
}

func NewHandler() *Handler {
	return &Handler{
		commands: []Command{
			// 🍵 1. สำหรับผู้ใช้งานทั่วไป (General Commands)
			{Name: "/matcha", Format: "/matcha", Description: "แสดงคู่มือการใช้งานและแผงควบคุมระบบ Matcha V2 เบื้องต้น", Category: "general"},
			{Name: "/stats", Format: "/stats [target]", Description: "ตรวจสอบสถิติการส่งงาน มาสาย ขาด ลา ของตัวเองหรือระบุแท็กคนอื่นเพื่อดูสถิติได้", Category: "general"},
			{Name: "/house-members", Format: "/house-members", Description: "เช็ครายชื่อสมาชิกทั้งหมดในบ้านปัจจุบัน (ใช้คำสั่งนี้ในห้องของบ้านนั้นๆ)", Category: "general"},
			{Name: "/linkaccount", Format: "/linkaccount <firstname> <lastname> <duration>", Description: "ผูกบัญชี Discord กับชื่อจริงและระยะเวลาฝึกงาน เพื่อเปิดใช้ระบบเช็คโควต้าวันลาอัตโนมัติ", Category: "general"},
			{Name: "!ping", Format: "!ping", Description: "เช็คสถานะการทำงานของบอท (บอทจะตอบกลับว่า 🏓 Pong!)", Category: "general"},
			{Name: "!hello", Format: "!hello", Description: "ทักทายบอทและให้บอทพิมพ์ทักทายกลับ", Category: "general"},
			{Name: "!members", Format: "!members", Description: "เช็ครายชื่อสมาชิกทั้งหมดของบ้านนั้นๆ (แบบย่อและแท็กผู้ใช้)", Category: "general"},
			{Name: "!clear", Format: "!clear <จำนวน>", Description: "ลบข้อความในช่องแชทปัจจุบัน 1-100 ข้อความ (ต้องมีสิทธิ์ Manage Messages)", Category: "general"},

			// 🎓 2. สำหรับทีมผู้ดูแลระบบ (Academy & Admin Commands)
			{Name: "/matchav2", Format: "/matchav2 [action: guide|check]", Description: "แสดงคู่มือผู้ดูแลระบบ Matcha V2 (guide: แสดงคู่มือ log, check: เช็คสถานะการเชื่อมข้อมูล Google Sheet)", Category: "admin"},
			{Name: "/feed", Format: "/feed title:<หัวข้อ> details:<รายละเอียด> target:<เป้าหมาย>", Description: "ยิงประกาศไปยังบ้านต่างๆ พร้อม Tag ยศประจำบ้านนั้นๆ อัตโนมัติ (เป้าหมาย: เลขบ้าน, all, หรือ academy)", Category: "admin"},
			{Name: "/announce", Format: "/announce title:<หัวข้อ> details:<รายละเอียด>", Description: "ยิงประกาศด่วนเข้าทุกบ้าน พร้อม Tag สมาชิกทุกคนในเซิร์ฟเวอร์พร้อมกัน", Category: "admin"},
			{Name: "/add", Format: "/add target:<แท็กคน> period:<รอบเช้า/รอบเย็น>", Description: "เพิ่มข้อมูลส่งงาน (แอดมือ) ให้ลูกบ้านในรอบที่ต้องการ บอทจะแจ้งเตือนเข้าห้องบ้านของคนนั้นๆ", Category: "admin"},
			{Name: "!sync", Format: "!sync", Description: "ดึงข้อมูลส่งงาน ลางาน และประมวลผลคนขาดงานของวันนี้จากทุกบ้านมารวมกันใหม่ให้สมบูรณ์ 100%", Category: "admin"},
			{Name: "!sync-today", Format: "!sync-today", Description: "ซิงค์ประวัติการส่งงานรอบเช้าและเย็นของวันนี้ใหม่จากการสแกนประวัติการแชท", Category: "admin"},
			{Name: "!sync-late", Format: "!sync-late", Description: "ย้อนเช็คประวัติแชทวันนี้และอัปเดตคนที่ส่งงานหลังเวลา 10:00 น. เป็นสถานะ 'มาสาย (🟠)'", Category: "admin"},
			{Name: "!extend-time", Format: "!extend-time", Description: "ต่อเวลาพิเศษในการส่ง Daily Report รอบเช้าอีก 30 นาที (ส่งได้ถึง 11:00 น.) พร้อมแจ้งเตือนไปยังทุกบ้าน", Category: "admin"},
			{Name: "!button", Format: "!button", Description: "เสกปุ่มกดเพื่อรับยศประจำบ้านและยศ Trainee สำหรับสมาชิกใหม่", Category: "admin"},
			{Name: "!clear-trainee", Format: "!clear-trainee", Description: "ไล่ลบข้อความประกาศแจ้งเตือนกดรับยศ Trainee เก่าๆ ที่ตกค้างในทุกบ้านออก", Category: "admin"},
			{Name: "!clear-report", Format: "!clear-report @ชื่อคน", Description: "ลบข้อมูลการเช็คชื่อ/ลางานของสมาชิกคนนั้นประจำวันนี้ทั้งหมดเพื่อให้เขาสามารถส่งรายงานใหม่ได้", Category: "admin"},
			{Name: "!clear-house", Format: "!clear-house <เลขบ้าน>", Description: "ลบข้อมูลรายงานประจำวันของสมาชิกทุกคนในบ้านหลังนั้นออก (เช่น !clear-house 7)", Category: "admin"},
			{Name: "!academy-members", Format: "!academy-members", Description: "ตรวจสอบรายชื่อสมาชิกทั้งหมดที่มียศทีม Academy ในเซิร์ฟเวอร์", Category: "admin"},
			{Name: "!preview-morning", Format: "!preview-morning [แท็กห้องบ้าน]", Description: "พรีวิวตารางสรุปผลการส่งงานรอบเช้าของบ้านที่แท็ก (ถ้าไม่แท็กจะใช้ห้องปัจจุบัน) ข้อความลบใน 10 นาที", Category: "admin"},
			{Name: "!preview-evening", Format: "!preview-evening [แท็กห้องบ้าน]", Description: "พรีวิวตารางสรุปผลการส่งงานรอบเย็นของบ้านที่แท็ก (ถ้าไม่แท็กจะใช้ห้องปัจจุบัน) ข้อความลบใน 10 นาที", Category: "admin"},
			{Name: "!preview-academy-morning", Format: "!preview-academy-morning", Description: "สรุปผลรายงานรอบเช้าของทีม Academy (ใช้ในห้อง Standup ของ Academy)", Category: "admin"},
			{Name: "!preview-academy-evening", Format: "!preview-academy-evening", Description: "สรุปผลรายงานรอบเย็นของทีม Academy (ใช้ในห้อง Standup ของ Academy)", Category: "admin"},
			{Name: "!preview-leave", Format: "!preview-leave", Description: "สรุปยอดรายชื่อคนที่ลางานและเหตุผลทั้งหมดของวันนี้ (ใช้ในห้องแจ้งลา)", Category: "admin"},

			// 📊 3. สำหรับห้อง log-check-in
			{Name: "!ยอดคน", Format: "!ยอดคน (หรือ !hall / !all)", Description: "ดูสถิติสรุปยอดรวมสมาชิกและจำนวนคนส่งงานรอบเช้า/เย็น ของทุกๆ บ้านรวมถึงทีม Academy", Category: "log"},
			{Name: "!คนขาด เช้า", Format: "!คนขาด เช้า (หรือ !absent เช้า)", Description: "ตรวจสอบรายชื่อคนที่ยังไม่ได้รายงานตัวรอบเช้า พร้อม Ping เรียกรวมตัวทันที", Category: "log"},
			{Name: "!คนขาด เย็น", Format: "!คนขาด เย็น (หรือ !absent เย็น)", Description: "ตรวจสอบรายชื่อคนที่ยังไม่ได้รายงานตัวรอบเย็น พร้อม Ping เรียกรวมตัวทันที", Category: "log"},
			{Name: "!1 ถึง !30", Format: "!1 ถึง !30 (หรือ !h1 ถึง !h30)", Description: "สรุปผลสถานะการส่งรายงานตัวรายบุคคลของบ้านเลขที่นั้นๆ ของวันนี้ (เช้า/เย็น/ลา)", Category: "log"},
			{Name: "!ha", Format: "!ha (หรือ !a)", Description: "สรุปผลสถานะการส่งรายงานตัวของทีม Academy", Category: "log"},

			// 🧪 4. คำสั่งจำลองและทดสอบระบบ (Test Commands)
			{Name: "!test-morning", Format: "!test-morning", Description: "ยิงข้อความเช็คชื่อรอบเช้าจำลองพร้อมปุ่มกดรับยศแบบจำลอง (ลบตัวเองใน 10 นาที)", Category: "test"},
			{Name: "!test-morning-here", Format: "!test-morning-here", Description: "ส่งข้อความเช็คชื่อรอบเช้าจำลองในห้องนี้เท่านั้น", Category: "test"},
			{Name: "!test-evening", Format: "!test-evening", Description: "ยิงข้อความเช็คชื่อรอบเย็นจำลองพร้อมปุ่มรับยศประจำบ้านและยศ Trainee", Category: "test"},
			{Name: "!test-evening-here", Format: "!test-evening-here", Description: "ส่งข้อความเช็คชื่อรอบเย็นจำลองในห้องนี้เท่านั้น", Category: "test"},
			{Name: "!test-pass", Format: "!test-pass", Description: "ยิงรายงานประจำวันจำลองที่ระบุวันที่ถูกต้องไปยังทุกบ้าน เพื่อเช็คเครื่องหมายถูก (✅)", Category: "test"},
			{Name: "!test-pass-here", Format: "!test-pass-here", Description: "ส่งข้อความส่ง Daily Report ที่ถูกต้องจำลองเฉพาะในห้องแชทนี้", Category: "test"},
			{Name: "!test-fail", Format: "!test-fail", Description: "ยิงรายงานประจำวันจำลองที่ระบุวันที่ผิดไปยังทุกบ้าน เพื่อเช็คเครื่องหมายกากบาท (❌)", Category: "test"},
			{Name: "!test-fail-here", Format: "!test-fail-here", Description: "ส่งข้อความส่ง Daily Report ที่เขียนวันที่ผิดจำลองเฉพาะในห้องแชทนี้", Category: "test"},
			{Name: "!clear-test", Format: "!clear-test", Description: "ไล่ลบข้อความที่มีคำว่า [TEST] ที่บอทเคยยิงออกไปทั้งหมดในทุกบ้าน", Category: "test"},
			{Name: "!trigger-morning", Format: "!trigger-morning [remove]", Description: "สั่งยิงแจ้งเตือนรอบเช้าจริงไปยังทุกบ้านทันที (หรือระบุ remove เพื่อสั่งลบ)", Category: "test"},
			{Name: "!trigger-evening", Format: "!trigger-evening [remove]", Description: "สั่งยิงแจ้งเตือนรอบเย็นจริงไปยังทุกบ้านทันที (หรือระบุ remove เพื่อสั่งลบ)", Category: "test"},
			{Name: "!notify-report", Format: "!notify-report", Description: "ยิงข้อความประกาศเตือนเรื่องกรอกข้อมูล Daily Report ก่อน 10:00 น. ไปยังทุกบ้าน", Category: "test"},
		},
	}
}

// GetCommandsHandler returns the list of bot commands
func (h *Handler) GetCommandsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		shared.Error(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}
	shared.Success(w, h.commands)
}
