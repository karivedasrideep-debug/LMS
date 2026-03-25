export const createCertificate = async ({ studentName, courseName, score, completedAt, department }) => {
  const jsPDFModule = await import('jspdf');
  const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297, H = 210;

  // ── Background: white ──────────────────────────────────────────
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');

  // ── Subtle light grey tinted top band ─────────────────────────
  doc.setFillColor(250, 248, 248);
  doc.rect(0, 0, W, 48, 'F');

  // ── Outer border: crimson ──────────────────────────────────────
  doc.setDrawColor(139, 0, 0);
  doc.setLineWidth(1.5);
  doc.rect(8, 8, W - 16, H - 16);

  // ── Inner border: gold ─────────────────────────────────────────
  doc.setDrawColor(232, 160, 32);
  doc.setLineWidth(0.5);
  doc.rect(11, 11, W - 22, H - 22);

  // ── Corner accents ─────────────────────────────────────────────
  const corner = (x, y, dx, dy) => {
    doc.setDrawColor(139, 0, 0);
    doc.setLineWidth(2.5);
    doc.line(x, y, x + dx, y);
    doc.line(x, y, x, y + dy);
  };
  corner(8, 8, 18, 18);
  corner(W - 8, 8, -18, 18);
  corner(8, H - 8, 18, -18);
  corner(W - 8, H - 8, -18, -18);

  // ── Arohak logo watermark (large, centered, very faint) ────────
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new window.Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = i.width; canvas.height = i.height;
        const ctx = canvas.getContext('2d');
        // Draw image then make black pixels transparent
        ctx.drawImage(i, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imageData.data;
        for (let p = 0; p < d.length; p += 4) {
          const brightness = (d[p] + d[p+1] + d[p+2]) / 3;
          // Make dark/black pixels transparent, keep colored pixels at low opacity
          d[p+3] = brightness < 30 ? 0 : Math.round(brightness * 0.12);
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      i.onerror = reject;
      i.src = '/arohak-logo.png';
    });
    const size = 110;
    doc.addImage(img, 'PNG', W / 2 - size / 2, H / 2 - size / 2 + 5, size, size);
  } catch {
    // fallback: faint text watermark
    doc.setTextColor(245, 235, 235);
    doc.setFontSize(120);
    doc.setFont('helvetica', 'bold');
    doc.text('A', W / 2, H / 2 + 30, { align: 'center' });
  }

  // ── Header: crimson pill with org name ────────────────────────
  doc.setFillColor(139, 0, 0);
  doc.roundedRect(W / 2 - 45, 16, 90, 12, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('AROHAK LEARNING PORTAL', W / 2, 23.5, { align: 'center' });

  // ── Gold divider line ──────────────────────────────────────────
  doc.setDrawColor(232, 160, 32);
  doc.setLineWidth(0.8);
  doc.line(30, 34, W - 30, 34);

  // ── "CERTIFICATE OF COMPLETION" ───────────────────────────────
  doc.setTextColor(139, 0, 0);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE OF COMPLETION', W / 2, 44, { align: 'center' });

  // ── "This is to certify that" ─────────────────────────────────
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('This is to certify that', W / 2, 60, { align: 'center' });

  // ── Student name ───────────────────────────────────────────────
  doc.setTextColor(26, 26, 26);
  doc.setFontSize(30);
  doc.setFont('helvetica', 'bold');
  doc.text(studentName, W / 2, 78, { align: 'center' });

  // Underline name with gold
  const nameW = doc.getTextWidth(studentName);
  doc.setDrawColor(232, 160, 32);
  doc.setLineWidth(0.8);
  doc.line(W / 2 - nameW / 2, 81, W / 2 + nameW / 2, 81);

  // ── Department ────────────────────────────────────────────────
  let nextY = 91;
  if (department) {
    doc.setTextColor(139, 0, 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(department, W / 2, nextY, { align: 'center' });
    nextY += 10;
  }

  // ── "has successfully completed" ──────────────────────────────
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('has successfully completed the course', W / 2, nextY, { align: 'center' });
  nextY += 13;

  // ── Course name ───────────────────────────────────────────────
  doc.setTextColor(139, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(courseName, W / 2, nextY, { align: 'center' });
  nextY += 12;

  // ── Score badge ───────────────────────────────────────────────
  doc.setFillColor(253, 245, 230);
  doc.setDrawColor(232, 160, 32);
  doc.setLineWidth(0.5);
  doc.roundedRect(W / 2 - 22, nextY - 6, 44, 11, 3, 3, 'FD');
  doc.setTextColor(180, 100, 0);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Score: ${score}%  ·  Pass`, W / 2, nextY + 1.5, { align: 'center' });

  // ── Bottom signature section ───────────────────────────────────
  const sigY = H - 28;
  const dateStr = new Date(completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Left: date
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.4);
  doc.line(28, sigY, 100, sigY);
  doc.setTextColor(26, 26, 26);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(dateStr, 64, sigY - 4, { align: 'center' });
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Date of Completion', 64, sigY + 5, { align: 'center' });

  // Right: signature
  doc.setDrawColor(200, 200, 200);
  doc.line(W - 100, sigY, W - 28, sigY);
  doc.setTextColor(26, 26, 26);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Arohak Learning Portal', W - 64, sigY - 4, { align: 'center' });
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Authorized Signature', W - 64, sigY + 5, { align: 'center' });

  // ── Bottom gold line ───────────────────────────────────────────
  doc.setDrawColor(232, 160, 32);
  doc.setLineWidth(0.5);
  doc.line(28, H - 14, W - 28, H - 14);

  // ── Footer tagline ─────────────────────────────────────────────
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('ATTITUDE DETERMINES ALTITUDE  ·  arohak.com', W / 2, H - 10, { align: 'center' });

  doc.save(`Certificate_${studentName.replace(/\s+/g, '_')}_${courseName.replace(/\s+/g, '_')}.pdf`);
};
