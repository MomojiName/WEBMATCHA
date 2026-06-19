/**
 * Main application script coordinating dashboard state, updates, and animations.
 */

document.addEventListener('DOMContentLoaded', () => {
	// Initialize UI animations and features
	initMobileMenu();
	initCommandTypingSimulator();
	initConsoleLogs();
	
	// Start dashboard live sync
	initDashboardSync();
});

/* -------------------------------------------------------------------------- */
/* Mobile Menu Toggle                                                         */
/* -------------------------------------------------------------------------- */
function initMobileMenu() {
	// Mobile Menu logic is now handled via the command modal.
	// You can add additional mobile-specific toggle logic here if needed.
}

/* -------------------------------------------------------------------------- */
/* Typewriter Terminal Simulator                                              */
/* -------------------------------------------------------------------------- */
let isTerminalOverridden = false;
let customTargetText = '';
let customTargetOutput = '';

function initCommandTypingSimulator() {
	const textEl = document.getElementById('terminal-typed-text');
	const outputEl = document.getElementById('terminal-output-log');
	if (!textEl) return;

	const phrases = [
		{ text: '/stats', output: 'กำลังดึงสถิติรายงานตัวของคุณจากฐานข้อมูล...' },
		{ text: '/linkaccount Somchai Dev 3', output: 'ผูกบัญชีสำเร็จ! ตรวจพบโควต้าวันลาฝึกงานคงเหลือ 6 วัน...' },
		{ text: '!ping', output: '🏓 Pong! (เชื่อมต่อ Shard #1 สำเร็จใน 94ms)' },
		{ text: '/matchav2 guide', output: 'แสดงหน้าคู่มือการใช้งานระบบสำหรับผู้ดูแลระบบ...' }
	];

	let phraseIndex = 0;
	let charIndex = 0;
	let isDeleting = false;
	let typingSpeed = 150;
	let typeTimeout = null;

	window.simulateCommand = function(name, text, output) {
		isTerminalOverridden = true;
		customTargetText = text;
		customTargetOutput = output;
		isDeleting = true; // force deleting of whatever is there
		clearTimeout(typeTimeout);
		typeCustom();
		
		if (window.triggerDiscordAction) {
			window.triggerDiscordAction(name, text, output);
		}
	};

	function typeCustom() {
		if (!isTerminalOverridden) return;
		
		if (isDeleting) {
			const currentTxt = textEl.textContent;
			if (currentTxt.length > 0) {
				textEl.textContent = currentTxt.substring(0, currentTxt.length - 1);
				typingSpeed = 20;
			} else {
				isDeleting = false;
				charIndex = 0;
				typingSpeed = 300;
				if (outputEl) outputEl.style.opacity = '0';
			}
		} else {
			textEl.textContent = customTargetText.substring(0, charIndex + 1);
			charIndex++;
			typingSpeed = 50 + Math.random() * 50;
			
			if (charIndex >= customTargetText.length) {
				if (outputEl) {
					outputEl.textContent = customTargetOutput;
					outputEl.style.opacity = '1';
				}
				// Resume default loop after 3 seconds
				typeTimeout = setTimeout(() => {
					isTerminalOverridden = false;
					isDeleting = true;
					type();
				}, 3000);
				return; // Stop typing
			}
		}
		typeTimeout = setTimeout(typeCustom, typingSpeed);
	}

	function type() {
		if (isTerminalOverridden) return; // Abort default loop if user overrides

		const currentPhrase = phrases[phraseIndex];
		const fullText = currentPhrase.text;

		if (isDeleting) {
			const currentTxt = textEl.textContent;
			if (currentTxt.length > 0) {
				textEl.textContent = currentTxt.substring(0, currentTxt.length - 1);
				typingSpeed = 30;
			} else {
				isDeleting = false;
				charIndex = 0;
				phraseIndex = (phraseIndex + 1) % phrases.length;
				typingSpeed = 500;
				if (outputEl) outputEl.style.opacity = '0.4';
			}
		} else {
			textEl.textContent = fullText.substring(0, charIndex + 1);
			charIndex++;
			typingSpeed = 100 + Math.random() * 50;

			if (charIndex >= fullText.length) {
				typingSpeed = 2000;
				isDeleting = true;
				if (outputEl) {
					outputEl.textContent = currentPhrase.output;
					outputEl.style.opacity = '1';
				}
			}
		}

		typeTimeout = setTimeout(type, typingSpeed);
	}

	// Start typewriter
	typeTimeout = setTimeout(type, 1000);
}

/* -------------------------------------------------------------------------- */
/* OS Dynamic Console Logs Simulator                                          */
/* -------------------------------------------------------------------------- */
function initConsoleLogs() {
	const consoleBox = document.getElementById('console-logs');
	if (!consoleBox) return;

	const logTemplates = [
		{ text: 'กำลังเชื่อมต่อกับ Discord Shard #{shard} (Latency {latency}ms)...', type: 'info' },
		{ text: 'โหลดสคริปต์สแกนสรุปยอดรายงานตัว dailyReportScanner.go สำเร็จ', type: 'success' },
		{ text: '[Nodes Check] เซิร์ฟเวอร์หลัก NL ทำงานปกติ ประมวลผลสำเร็จ {playing} reports', type: 'info' },
		{ text: '[Health Scanner] ไม่พบการตอบสนองที่ล่าช้าใน Cluster Akiyama', type: 'success' },
		{ text: '[Queue Manager] เคลียร์ข้อมูลประวัติส่งงานชั่วคราวเพื่อประหยัดหน่วยความจำ', type: 'info' },
		{ text: '[Sync Engine] ดึงข้อมูลรายชื่อจาก Google Sheet สำเร็จ - ไม่มีข้อมูลตกหล่น', type: 'success' }
	];

	function addConsoleLine() {
		const timeStr = new Date().toLocaleTimeString();
		const template = logTemplates[Math.floor(Math.random() * logTemplates.length)];
		
		// Fill details
		let text = template.text
			.replace('{shard}', Math.floor(Math.random() * 368) + 1)
			.replace('{latency}', Math.floor(Math.random() * 20) + 80)
			.replace('{playing}', Math.floor(Math.random() * 100) + 150);

		const line = document.createElement('span');
		line.className = `console-line ${template.type}`;
		line.textContent = `[${timeStr}] ${text}`;
		
		consoleBox.appendChild(line);
		
		// Scroll to bottom
		consoleBox.scrollTop = consoleBox.scrollHeight;

		// Limit log list lines
		if (consoleBox.children.length > 20) {
			consoleBox.removeChild(consoleBox.firstChild);
		}

		// Schedule next random log
		setTimeout(addConsoleLine, 4000 + Math.random() * 6000);
	}

	// Initial lines
	consoleBox.innerHTML = `
		<span class="console-line info">[${new Date().toLocaleTimeString()}] MatchaV2 OS v5.0.0 บู๊ตระบบ...</span>
		<span class="console-line success">[${new Date().toLocaleTimeString()}] โหลดบิลด์สำเร็จ ไม่พบข้อบกพร่อง</span>
		<span class="console-line">[${new Date().toLocaleTimeString()}] เริ่มต้นระบบตรวจสอบเซิร์ฟเวอร์แบบเรียลไทม์...</span>
	`;
	
	setTimeout(addConsoleLine, 3000);
}

/* -------------------------------------------------------------------------- */
/* Dashboard Live Syncer                                                     */
/* -------------------------------------------------------------------------- */
async function initDashboardSync() {
	// Initial fetch
	await updateDashboardData();
	await updateChartData();
	await loadCommandsList();

	// Set periodic timers
	setInterval(updateDashboardData, 3000); // Fast update for live counters
	setInterval(updateChartData, 60000);    // Update chart every 1 min
}

async function updateDashboardData() {
	if (!window.API) return;

	try {
		// Fetch stats and nodes parallel
		const [stats, nodes] = await Promise.all([
			window.API.getStats(),
			window.API.getNodes()
		]);

		// Bind general statistics
		document.getElementById('lbl-timestamp-stats').textContent = `อัปเดตล่าสุด ${stats.timestamp}`;
		document.getElementById('lbl-timestamp-players').textContent = `อัปเดตล่าสุด ${stats.timestamp}`;
		document.getElementById('lbl-timestamp-nodes').textContent = `อัปเดตล่าสุด ${stats.timestamp}`;
		document.getElementById('lbl-timestamp-work').textContent = `อัปเดตล่าสุด ${stats.timestamp}`;

		document.getElementById('stat-guilds').textContent = stats.guilds.toLocaleString() + ' ดิส';
		document.getElementById('stat-shards').textContent = stats.shards.toLocaleString() + ' Shards';
		document.getElementById('stat-users').textContent = stats.users.toLocaleString();
		
		const latencyEl = document.getElementById('stat-latency');
		latencyEl.innerHTML = `${stats.latency_ms} ms <span class="badge-status badge-green">ปกติ</span>`;

		// Bind HR details
		document.getElementById('stat-playing').textContent = stats.morning_check_ins.toLocaleString() + ' คน';
		document.getElementById('stat-idle').textContent = stats.evening_check_ins.toLocaleString() + ' คน';
		
		const absencesEl = document.getElementById('stat-absences');
		if(absencesEl) absencesEl.textContent = (stats.absences_today || 0).toLocaleString() + ' คน';
		
		document.getElementById('stat-listeners').textContent = stats.leaves_today.toLocaleString() + ' วัน';
		
		const successRateEl = document.getElementById('stat-stutter');
		successRateEl.innerHTML = `${stats.success_rate.toFixed(1)}% <span class="badge-status badge-green">ปกติ</span>`;

		// Bind Kuma Servers list (NL, Akiyama, Harumi, GH)
		const nodeContainer = document.getElementById('node-status-list');
		if (nodeContainer && nodes.kuma_servers) {
			nodeContainer.innerHTML = nodes.kuma_servers.map(n => `
				<div class="node-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.7rem 1.1rem; background: rgba(255, 255, 255, 0.015); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
					<span class="node-name" style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${n.name}</span>
					<span class="kuma-online-badge">${n.status_text}</span>
				</div>
			`).join('');
		}

		// Bind KumaVPS Node Grid
		const vpsContainer = document.getElementById('vps-nodes-container');
		if (vpsContainer && nodes.vps_nodes) {
			vpsContainer.innerHTML = nodes.vps_nodes.map(n => {
				let badgeClass = 'badge-free';
				if (n.status_type === 'danger') badgeClass = 'badge-full';
				else if (n.status_type === 'warning') badgeClass = 'badge-near-full';
				
				return `
					<div class="vps-node-card">
						<div class="vps-node-info">
							<div class="vps-node-icon">
								<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
									<rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
									<line x1="6" y1="6" x2="6.01" y2="6"></line>
									<line x1="6" y1="18" x2="6.01" y2="18"></line>
								</svg>
							</div>
							<div class="vps-node-details">
								<span class="vps-node-title">${n.name}</span>
								<span class="vps-node-cpu">${n.cpu}</span>
							</div>
						</div>
						<span class="vps-badge ${badgeClass}">${n.status_text}</span>
					</div>
				`;
			}).join('');
		}

	} catch (error) {
		console.error('Dashboard synchronization failed:', error);
	}
}

async function updateChartData() {
	if (!window.API || !window.renderSVGChart) return;

	try {
		const chartData = await window.API.getChartData();
		
		// Optional: if currently showing bot usage, modify the data slightly for a visual gimmick
		let displayData = chartData;
		if (!window.isReportingVolume && window.isReportingVolume !== undefined) {
			displayData = chartData.map(d => ({
				...d,
				players: Math.max(0, Math.floor(d.players * 1.5 + (Math.random() * 50)))
			}));
		}

		window.renderSVGChart('chart-canvas-wrapper', displayData);
	} catch (error) {
		console.error('Chart synchronization failed:', error);
	}
}

// Chart Title Looping Effect (1 minute interval)
window.isReportingVolume = true;
setInterval(() => {
	const titleElement = document.getElementById('chart-title-text');
	if (!titleElement) return;

	titleElement.style.opacity = 0;
	setTimeout(() => {
		if (window.isReportingVolume) {
			titleElement.innerText = 'ปริมาณการทำงานบอทและใช้งานบอท';
		} else {
			titleElement.innerText = 'ปริมาณการรายงานตัวใน 24 ชั่วโมงที่ผ่านมา';
		}
		window.isReportingVolume = !window.isReportingVolume;
		titleElement.style.opacity = 1;
		
		// Re-render chart to show the change
		updateChartData();
	}, 500);
}, 60000);

let allCommands = [];

async function loadCommandsList() {
	if (!window.API) return;

	try {
		allCommands = await window.API.getCommands();
		
		const mainCmdList = document.getElementById('bot-commands-container');
		const modalCmdList = document.getElementById('commands-list');

		function renderCommandsToContainer(container, category) {
			if (!container) return;
			if (!allCommands || allCommands.length === 0) {
				container.innerHTML = '<p style="color: var(--text-muted); text-align: center;">ไม่มีข้อมูลคำสั่ง</p>';
				return;
			}
			const filtered = category === 'all' ? allCommands : allCommands.filter(c => c.category === category);
			
			if (filtered.length === 0) {
				container.innerHTML = '<p style="color: var(--text-muted); text-align: center;">ไม่มีคำสั่งในหมวดหมู่นี้</p>';
				return;
			}
			
			container.innerHTML = filtered.map(cmd => {
				const safeText = cmd.format.replace(/'/g, "\\'").replace(/"/g, '&quot;');
				const safeOutput = cmd.description.replace(/'/g, "\\'").replace(/"/g, '&quot;');
				const safeDisplayFormat = cmd.format.replace(/</g, '&lt;').replace(/>/g, '&gt;');
				return `
				<div class="cmd-item" onclick="window.simulateCommand('${cmd.name}', '${safeText}', '${safeOutput}')" style="cursor: pointer; background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; transition: background 0.2s, transform 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.05)'; this.style.transform='translateX(4px)';" onmouseout="this.style.background='rgba(255,255,255,0.02)'; this.style.transform='none';">
					<span class="cmd-name" style="font-weight: 600; color: var(--accent-primary); display: block; margin-bottom: 0.5rem; pointer-events: none;">
						${cmd.name} <span style="font-size:0.8rem; color:var(--text-muted); font-weight:normal; margin-left:8px;">(${safeDisplayFormat})</span>
					</span>
					<span class="cmd-desc" style="font-size: 0.9rem; color: var(--text-muted); pointer-events: none;">${cmd.description}</span>
				</div>
				`;
			}).join('');
		}

		// Initial render
		renderCommandsToContainer(mainCmdList, 'general');
		renderCommandsToContainer(modalCmdList, 'general');

		// Set up category tab listeners for Main Page
		const mainTabs = document.querySelectorAll('#commands-tabs-selector .tab-btn');
		if(mainTabs.length > 0) {
			mainTabs.forEach(btn => {
				btn.addEventListener('click', (e) => {
					mainTabs.forEach(b => b.classList.remove('active'));
					e.currentTarget.classList.add('active');
					const category = e.currentTarget.getAttribute('data-category');
					renderCommandsToContainer(mainCmdList, category);
				});
			});
		}

		// Set up category tab listeners for Modal
		const modalTabs = document.querySelectorAll('#modal-tabs-selector .tab-btn');
		if(modalTabs.length > 0) {
			modalTabs.forEach(btn => {
				btn.addEventListener('click', (e) => {
					modalTabs.forEach(b => b.classList.remove('active'));
					e.currentTarget.classList.add('active');
					const category = e.currentTarget.getAttribute('data-category');
					renderCommandsToContainer(modalCmdList, category);
				});
			});
		}

		// Modal Open/Close Logic
		const menuBtn = document.getElementById('menu-toggle');
		const modal = document.getElementById('commands-modal');
		const closeBtn = document.getElementById('modal-close');
		
		if (menuBtn && modal && closeBtn) {
			menuBtn.addEventListener('click', () => {
				renderCommandsToContainer(modalCmdList, 'general');
				if (modalTabs.length > 0) {
					modalTabs.forEach(b => b.classList.remove('active'));
					modalTabs[0].classList.add('active'); // reset to general
				}
				modal.classList.add('active');
			});

			closeBtn.addEventListener('click', () => {
				modal.classList.remove('active');
			});

			modal.addEventListener('click', (e) => {
				if (e.target === modal) {
					modal.classList.remove('active');
				}
			});
		}
		
	} catch (error) {
		console.error('Commands load failed:', error);
		const container = document.getElementById('bot-commands-container');
		if (container) {
			container.innerHTML = '<span style="color: var(--text-red);">โหลดรายการคำสั่งล้มเหลว</span>';
		}
	}
}

function renderFilteredCommands(category) {
	const container = document.getElementById('bot-commands-container');
	if (!container) return;

	const filtered = allCommands.filter(c => c.category === category);
	if (filtered.length === 0) {
		container.innerHTML = '<span style="color: var(--text-muted);">ไม่มีคำสั่งในหมวดหมู่นี้</span>';
		return;
	}

	container.innerHTML = filtered.map(c => {
		const safeFormat = c.format.replace(/</g, '&lt;').replace(/>/g, '&gt;');
		return `
		<span class="command-item" data-name="${c.name}" data-format="${c.format}" data-desc="${c.description}">
			<span style="color: #10b981;">${c.name}</span>
			<span style="color: #dbdee1; font-size: 0.8rem; margin-left: 8px;">(${safeFormat})</span>
		</span>
		<div style="font-size: 0.85rem; color: #949ba4; margin-bottom: 12px; margin-top: 4px;">
			${c.description}
		</div>
		`;
	}).join('');

	// Add click listeners to trigger terminal preview
	const commandItems = container.querySelectorAll('.command-item');
	commandItems.forEach(item => {
		item.addEventListener('click', (e) => {
			const name = e.currentTarget.getAttribute('data-name');
			const format = e.currentTarget.getAttribute('data-format');
			const desc = e.currentTarget.getAttribute('data-desc');
			
			triggerTerminalAction(name, format, desc);
		});
	});
}

let terminalTypingTimeout;
function triggerTerminalAction(name, format, description) {
	isTerminalOverridden = true;
	const typedEl = document.getElementById('terminal-typed-text');
	const outputEl = document.getElementById('terminal-output-log');
	
	if (window.triggerDiscordAction) {
		window.triggerDiscordAction(name, format, description);
	}

	if (!typedEl || !outputEl) return;

	// Cancel any active typewriter animation loop
	clearTimeout(terminalTypingTimeout);
	typedEl.textContent = '';
	outputEl.style.opacity = '0.4';
	outputEl.textContent = 'กำลังพิมพ์คำสั่ง...';

	let charIndex = 0;
	function typeCharacter() {
		if (charIndex < format.length) {
			typedEl.textContent += format.charAt(charIndex);
			charIndex++;
			terminalTypingTimeout = setTimeout(typeCharacter, 40);
		} else {
			outputEl.textContent = description;
			outputEl.style.opacity = '1';
		}
	}
	
	terminalTypingTimeout = setTimeout(typeCharacter, 100);
}

// Window resize chart re-render handler
let resizeTimer;
window.addEventListener('resize', () => {
	clearTimeout(resizeTimer);
	resizeTimer = setTimeout(() => {
		updateChartData();
	}, 250);
});

/* -------------------------------------------------------------------------- */
/* Chatbot Logic                                                              */
/* -------------------------------------------------------------------------- */
function initChatbot() {
	const fab = document.getElementById('chatbot-fab');
	const windowEl = document.getElementById('chatbot-window');
	const closeBtn = document.getElementById('chatbot-close');
	const sendBtn = document.getElementById('chatbot-send');
	const inputEl = document.getElementById('chatbot-input');
	const messagesEl = document.getElementById('chatbot-messages');

	if (!fab || !windowEl) return;

	fab.addEventListener('click', () => {
		windowEl.classList.add('active');
		inputEl.focus();
	});

	closeBtn.addEventListener('click', () => {
		windowEl.classList.remove('active');
	});

	function addMessage(text, isUser) {
		const msgDiv = document.createElement('div');
		msgDiv.className = `chat-msg ${isUser ? 'user-msg' : 'bot-msg'}`;
		msgDiv.innerHTML = text;
		messagesEl.appendChild(msgDiv);
		messagesEl.scrollTop = messagesEl.scrollHeight;
	}

	function handleSend() {
		const text = inputEl.value.trim();
		if (!text) return;

		addMessage(text, true);
		inputEl.value = '';

		// Process bot reply
		setTimeout(() => {
			let reply = "ขออภัยครับ ผมยังไม่เข้าใจคำถามของคุณ ลองถามเรื่อง 'เช็คอิน', 'สถิติ', 'ลางาน' หรือ 'แอดบอท' ดูนะครับ";
			const lower = text.toLowerCase();
			
			if (lower.includes('เช็คอิน') || lower.includes('รายงานตัว')) {
				reply = "การเช็คอินทำได้ง่ายๆ เพียงพิมพ์ <code>/checkin</code> ในช่องที่แอดมินกำหนดไว้ใน Discord ครับ ระบบจะบันทึกเวลาเข้างานให้ทันที";
			} else if (lower.includes('สถิติ') || lower.includes('เช็คยอด')) {
				reply = "คุณสามารถดูสถิติส่วนตัวได้โดยใช้คำสั่ง <code>/stats</code> หรือให้แอดมินดูภาพรวมจากบน Dashboard เว็บไซต์นี้ได้เลยครับ";
			} else if (lower.includes('ลา') || lower.includes('ขาดงาน') || lower.includes('ลางาน')) {
				reply = "หากต้องการยื่นลางาน ให้ใช้คำสั่ง <code>/leave</code> แล้วตามด้วยวันที่และเหตุผลครับ ระบบจะนำไปคำนวณโควต้าให้โดยอัตโนมัติ";
			} else if (lower.includes('แอดบอท') || lower.includes('เชิญ') || lower.includes('add')) {
				reply = "สามารถเชิญบอทเข้าเซิร์ฟเวอร์ได้โดยกดปุ่ม 'เชิญบอท' ที่หน้าเว็บ หรือให้แอดมินเซิร์ฟเวอร์ขอลิงก์เชิญจากผู้พัฒนาครับ";
			} else if (lower.includes('สวัสดี') || lower.includes('ดีครับ') || lower.includes('hello') || lower.includes('hi')) {
				reply = "สวัสดีครับ! ผมบอทผู้ช่วย MatchaV2 ยินดีให้บริการครับ มีอะไรให้ผมช่วยไหมครับ?";
			}

			addMessage(reply, false);
		}, 600 + Math.random() * 400); // simulate typing delay
	}

	sendBtn.addEventListener('click', handleSend);
	inputEl.addEventListener('keypress', (e) => {
		if (e.key === 'Enter') handleSend();
	});
}

/* -------------------------------------------------------------------------- */
/* Discord UI Simulator                                                       */
/* -------------------------------------------------------------------------- */
let discordSimTimeout = null;
let discordCustomLoopTimeout = null;
let discordIsCustomLoopActive = false;

const defaultDiscordCommands = [
	{ name: '/stats', format: '/stats', desc: 'ตรวจสอบสถิติการส่งงาน มาสาย ขาด ลา ของตัวเองหรือระบุแท็กคนอื่น', args: [] },
	{ name: '/checkin', format: '/checkin', desc: 'รายงานตัวเข้างานประจำวัน', args: [] },
	{ name: '/leave', format: '/leave', desc: 'ยื่นเรื่องขอลา หรือแจ้งขาดงาน', args: [] },
	{ name: '/add', format: '/add target period', desc: 'เพิ่มข้อมูลเป้าหมาย', args: [{name: 'target', val: 'Somchai'}, {name: 'period', val: '3'}] }
];

let discordCmdIndex = 0;

function parseCommandFormat(name, format) {
	let args = [];
	const regex = /\[(.*?)\]|\<(.*?)\>|\((.*?)\)/g;
	let match;
	while ((match = regex.exec(format)) !== null) {
		const argName = match[1] || match[2] || match[3];
		if (argName.trim() !== '' && argName.trim() !== name) {
			args.push({ name: argName.trim(), val: 'example' });
		}
	}
	if (args.length === 0 && format.includes(' ')) {
		const parts = format.split(' ').slice(1);
		parts.forEach(p => {
			let cleanName = p.replace(/\[|\]|\<|\>|\(|\)/g,'').trim();
			if (cleanName && cleanName !== name) args.push({name: cleanName, val: 'test'});
		});
	}
	return args;
}

function playDiscordAnimation(cmdObj, onComplete) {
	const typedEl = document.getElementById('discord-mockup-typed');
	const popupEl = document.getElementById('discord-popup');
	const cmdNameEl = document.getElementById('discord-mockup-name');
	const cmdDescEl = document.getElementById('discord-mockup-desc');
	const historyEl = document.getElementById('discord-chat-history');

	if (!typedEl || !popupEl || !historyEl) return;

	typedEl.innerHTML = '';
	popupEl.classList.remove('active');
	clearTimeout(discordSimTimeout);

	const fullText = cmdObj.name;
	let charIndex = 0;

	function phase1TypeCmd() {
		if (charIndex < fullText.length) {
			typedEl.textContent = fullText.substring(0, charIndex + 1);
			charIndex++;
			if (charIndex === 2) {
				cmdNameEl.textContent = cmdObj.name;
				cmdDescEl.textContent = cmdObj.desc;
				popupEl.classList.add('active');
			}
			discordSimTimeout = setTimeout(phase1TypeCmd, 100 + Math.random() * 50);
		} else {
			discordSimTimeout = setTimeout(phase2LockArgs, 400);
		}
	}

	function phase2LockArgs() {
		popupEl.classList.remove('active');
		let html = `<span style="color: #dbdee1;">${cmdObj.name}</span>`;
		cmdObj.args.forEach((arg, idx) => {
			html += `<span class="discord-arg-block" id="discord-arg-${idx}"><span class="discord-arg-name">${arg.name}</span><span class="discord-arg-value"></span></span>`;
		});
		typedEl.innerHTML = html;

		if (cmdObj.args.length > 0) {
			discordSimTimeout = setTimeout(() => phase3TypeArg(0, 0), 400);
		} else {
			discordSimTimeout = setTimeout(phase4Enter, 800);
		}
	}

	function phase3TypeArg(argIdx, argCharIdx) {
		if (argIdx >= cmdObj.args.length) {
			discordSimTimeout = setTimeout(phase4Enter, 800);
			return;
		}

		const argData = cmdObj.args[argIdx];
		const argBlock = document.getElementById(`discord-arg-${argIdx}`);
		if (!argBlock) return;

		document.querySelectorAll('.discord-arg-block').forEach(el => el.classList.remove('active'));
		argBlock.classList.add('active');

		const valSpan = argBlock.querySelector('.discord-arg-value');
		
		if (argCharIdx < argData.val.length) {
			valSpan.textContent += argData.val.charAt(argCharIdx);
			discordSimTimeout = setTimeout(() => phase3TypeArg(argIdx, argCharIdx + 1), 80 + Math.random() * 50);
		} else {
			argBlock.classList.remove('active');
			discordSimTimeout = setTimeout(() => phase3TypeArg(argIdx + 1, 0), 300);
		}
	}

	function phase4Enter() {
		typedEl.innerHTML = ''; 
		const embedHtml = `
			<div class="discord-msg">
				<div class="discord-msg-avatar">🍵</div>
				<div class="discord-msg-content">
					<div class="discord-msg-header">
						<span class="discord-msg-author">Matcha V2</span>
						<span class="discord-msg-bot-tag">APP</span>
						<span class="discord-msg-time">Today at ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
					</div>
					<div class="discord-embed">
						<div class="discord-embed-title">✅ ระบบกำลังดำเนินการ</div>
						<div class="discord-embed-desc">${cmdObj.desc || "จำลองการทำงานเรียบร้อย"}</div>
					</div>
				</div>
			</div>
		`;
		
		historyEl.innerHTML = ''; // Clear previous messages to prevent clutter
		historyEl.insertAdjacentHTML('beforeend', embedHtml);

		discordSimTimeout = setTimeout(() => {
			if (onComplete) onComplete();
		}, 3000);
	}

	discordSimTimeout = setTimeout(phase1TypeCmd, 100); // Start instantly
}

function startDiscordDefaultLoop() {
	if (discordIsCustomLoopActive) return;
	const cmd = defaultDiscordCommands[discordCmdIndex];
	discordCmdIndex = (discordCmdIndex + 1) % defaultDiscordCommands.length;
	playDiscordAnimation(cmd, () => {
		if (!discordIsCustomLoopActive) {
			startDiscordDefaultLoop();
		}
	});
}

window.triggerDiscordAction = function(name, format, desc) {
	discordIsCustomLoopActive = true;
	clearTimeout(discordSimTimeout);
	clearTimeout(discordCustomLoopTimeout);
	
	const historyEl = document.getElementById('discord-chat-history');
	if (historyEl) historyEl.innerHTML = ''; 
	
	const typedEl = document.getElementById('discord-mockup-typed');
	if (typedEl) typedEl.innerHTML = '';

	const args = parseCommandFormat(name, format);
	
	// Inject mock examples if no arguments are found to make simulation more realistic
	if (args.length === 0) {
		if (name === '/linkaccount' || name === '/add') {
			args.push({ name: 'target', val: 'Somchai' });
			args.push({ name: 'period', val: '3' });
		} else if (name === '/stats') {
			args.push({ name: 'target', val: '@Somchai' });
		} else if (name === '/leave') {
			args.push({ name: 'reason', val: 'ป่วย' });
			args.push({ name: 'days', val: '2' });
		} else if (name === '/checkin' || name === '!ping' || name === '/matcha') {
			// No args needed
		} else {
			// Generic fallback arg if we want to show something
			args.push({ name: 'options', val: 'example' });
		}
	}

	const cmdObj = { name: name, format: format, desc: desc, args: args };

	function loopCustom() {
		if (!discordIsCustomLoopActive) return;
		playDiscordAnimation(cmdObj, loopCustom);
	}
	
	loopCustom();

	discordCustomLoopTimeout = setTimeout(() => {
		discordIsCustomLoopActive = false;
		if (historyEl) historyEl.innerHTML = '';
		startDiscordDefaultLoop();
	}, 60000);
};

function initDiscordSimulator() {
	startDiscordDefaultLoop();
}

document.addEventListener('DOMContentLoaded', () => {
	initChatbot();
	initDiscordSimulator();
});
