import type { ForensicReport } from '../types/forensics';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextRTL(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
): number {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let y = startY;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export async function generateForensicPngCard(
  report: ForensicReport,
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const accent =
    report.risk_score <= 25
      ? '#10B981'
      : report.risk_score <= 65
        ? '#F59E0B'
        : '#EF4444';
  const accentGlow =
    report.risk_score <= 25
      ? 'rgba(16, 185, 129, 0.22)'
      : report.risk_score <= 65
        ? 'rgba(245, 158, 11, 0.22)'
        : 'rgba(239, 68, 68, 0.24)';

  // 1. Deep Obsidian Background
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, 0, size, size);

  const grad1 = ctx.createRadialGradient(880, 180, 20, 880, 180, 520);
  grad1.addColorStop(0, 'rgba(14, 165, 233, 0.18)');
  grad1.addColorStop(1, 'transparent');
  ctx.fillStyle = grad1;
  ctx.fillRect(0, 0, size, size);

  const grad2 = ctx.createRadialGradient(240, 420, 20, 240, 420, 460);
  grad2.addColorStop(0, accentGlow);
  grad2.addColorStop(1, 'transparent');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, 0, size, size);

  // Subtle Cyber Grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
  ctx.lineWidth = 1;
  for (let pos = 0; pos <= size; pos += 45) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  // 2. Main Glassmorphic Card Container
  drawRoundedRect(ctx, 56, 56, size - 112, size - 112, 36);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(96, 57);
  ctx.lineTo(size - 96, 57);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 3. Header: DRAA-AI Shield & Title
  drawRoundedRect(ctx, 888, 102, 86, 86, 22);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.stroke();

  ctx.save();
  ctx.translate(931, 145);
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(20, -16);
  ctx.lineTo(20, 2);
  ctx.quadraticCurveTo(20, 18, 0, 26);
  ctx.quadraticCurveTo(-20, 18, -20, 2);
  ctx.lineTo(-20, -16);
  ctx.closePath();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, 1);
  ctx.lineTo(-2, 7);
  ctx.lineTo(9, -6);
  ctx.stroke();
  ctx.restore();

  ctx.direction = 'ltr';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px "Cairo", sans-serif';
  ctx.fillText('DRAA-AI', 865, 142);

  ctx.direction = 'rtl';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px "Cairo", sans-serif';
  ctx.fillText('درع الذكاء الاصطناعي لكشف الاحتيال', 865, 178);

  drawRoundedRect(ctx, 106, 114, 290, 46, 23);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText('FORENSIC ALERT CARD', 251, 143);

  ctx.beginPath();
  ctx.moveTo(106, 220);
  ctx.lineTo(974, 220);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 4. Risk Score Gauge + Verdict
  const cx = 230;
  const cy = 365;
  const radius = 92;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 18;
  ctx.stroke();

  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (Math.PI * 2 * report.risk_score) / 100;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 54px "JetBrains Mono", monospace';
  ctx.fillText(`${report.risk_score}%`, cx, cy + 12);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('RISK SCORE', cx, cy + 42);

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '700 22px "Cairo", sans-serif';
  const pillText = report.threat_type || 'تقرير أمني';
  const pillWidth = Math.min(
    480,
    Math.max(180, ctx.measureText(pillText).width + 52),
  );
  drawRoundedRect(ctx, 974 - pillWidth, 274, pillWidth, 48, 24);
  ctx.fillStyle = accentGlow;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.fillText(pillText, 974 - pillWidth / 2, 306);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = '900 46px "Cairo", sans-serif';
  wrapTextRTL(ctx, report.verdict_title, 974, 386, 580, 56, 2);

  // 5. Top 2 Red Flags Box
  drawRoundedRect(ctx, 106, 505, 868, 365, 24);
  ctx.fillStyle = 'rgba(5, 8, 17, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '800 25px "Cairo", sans-serif';
  ctx.fillText('أبرز المؤشرات المرصودة:', 934, 558);

  const topFlags =
    report.red_flags && report.red_flags.length > 0
      ? report.red_flags.slice(0, 2)
      : ['لم يتم رصد مؤشرات احتيالية خطيرة في هذا المحتوى.'];

  let currentY = 622;
  topFlags.forEach((flag) => {
    ctx.beginPath();
    ctx.arc(924, currentY - 9, 7, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 24px "Cairo", sans-serif';
    const nextY = wrapTextRTL(ctx, flag, 898, currentY, 755, 38, 3);
    currentY = nextY + 26;
  });

  // 6. Watermark Footer
  ctx.beginPath();
  ctx.moveTo(106, 915);
  ctx.lineTo(974, 915);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 22px "Cairo", sans-serif';
  ctx.fillText(
    'تم الفحص عبر نظام DRAA-AI | تطوير: ناجي رياض سالم عبدالله',
    size / 2,
    962,
  );

  ctx.direction = 'ltr';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(
    'Naji Riyadh Salem Abdullah • AI Cyber Fraud Shield',
    size / 2,
    994,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('تعذر توليد ملف الصورة.'));
      },
      'image/png',
      1.0,
    );
  });
}

export function buildFormattedReportText(report: ForensicReport): string {
  const flagsText = report.red_flags.map((f) => `• ${f}`).join('\n');
  return `🛡️ *تنبيه أمني من DRAA-AI (درع الذكاء الاصطناعي)*
━━━━━━━━━━━━━━━━━━
📌 *الحكم:* ${report.verdict_title}
⚠️ *نسبة الخطورة:* ${report.risk_score}/100
🏷️ *التصنيف:* ${report.threat_type}

🔍 *المؤشرات المرصودة:*
${flagsText}

✅ *الإجراء المطلوب:*
${report.actionable_advice}
━━━━━━━━━━━━━━━━━━
تطوير وهندسة: ناجي رياض سالم عبدالله | Naji Riyadh Salem Abdullah`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  return true;
}
