import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export interface LetterDocumentData {
  documentNumber: string;
  issueDate: Date;
  requestNumber: string;
  letterTypeName: string;
  employee: {
    name: string;
    nip: string;
    rank: string;
    position: string;
    departmentName?: string;
    roomName?: string;
  };
  startDate: Date;
  endDate: Date;
  durationDays: number;
  reason: string;
  destination?: string | null;
  activityName?: string | null;
  approvals: Array<{
    stepOrder: number;
    roleCode: string;
    status: string;
    signedAt: Date;
    approverName: string;
    approverNip: string;
    approverPosition: string;
  }>;
  verificationUrl: string;
  documentHash: string;
  template?: {
    institutionName?: string;
    agencyName?: string;
    agencyAddress?: string;
    agencyContact?: string;
    headerTitle?: string;
  };
}

export async function generateLetterPDF(data: LetterDocumentData): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 36, bottom: 36, left: 45, right: 45 },
        info: {
          Title: `${data.letterTypeName} - ${data.employee.name}`,
          Author: 'Badan Pendapatan Daerah Provinsi Lampung',
          Subject: data.documentNumber,
          Keywords: 'SIPERIZIN, BAPENDA, Surat Izin Resmi, TTE',
        },
      });

      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      const pageWidth = doc.page.width;
      const leftMargin = 45;
      const rightMargin = pageWidth - 45;
      const contentWidth = rightMargin - leftMargin;

      // ==========================================
      // 1. KOP SURAT RESMI BAPENDA PROVINSI LAMPUNG
      // ==========================================
      const logoPath = path.join(process.cwd(), 'public', 'images', 'logo-bapenda.jpg');
      doc.save();
      const logoX = leftMargin + 4;
      const logoY = 46;

      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, logoX, logoY, { width: 62 });
      } else {
        doc.circle(logoX + 26, logoY + 26, 26).lineWidth(2).strokeColor('#0F2744').stroke();
        doc.circle(logoX + 26, logoY + 26, 22).lineWidth(1).strokeColor('#D97706').stroke();
        doc.fontSize(8).fillColor('#0F2744').text('LAMPUNG', logoX + 6, logoY + 20, { width: 40, align: 'center' });
        doc.fontSize(6).fillColor('#D97706').text('BAPENDA', logoX + 6, logoY + 29, { width: 40, align: 'center' });
      }
      doc.restore();

      // Text Kop Surat
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#0F2744')
        .text('PEMERINTAH PROVINSI LAMPUNG', leftMargin + 65, 38, { width: contentWidth - 75, align: 'center' });
      
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#0F2744')
        .text('BADAN PENDAPATAN DAERAH', leftMargin + 65, 53, { width: contentWidth - 75, align: 'center' });
      
      doc.font('Helvetica').fontSize(8.5).fillColor('#333333')
        .text('Jalan Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung 35215', leftMargin + 65, 71, { width: contentWidth - 75, align: 'center' });
      
      doc.font('Helvetica').fontSize(8).fillColor('#444444')
        .text('Telepon: (0721) 481234 | Faksimile: (0721) 481235 | Website: bapenda.lampungprov.go.id', leftMargin + 65, 83, { width: contentWidth - 75, align: 'center' });

      // Double horizontal line (Standard Indonesian government letterhead)
      const lineY = 100;
      doc.moveTo(leftMargin, lineY).lineTo(rightMargin, lineY).lineWidth(2.5).strokeColor('#0F2744').stroke();
      doc.moveTo(leftMargin, lineY + 3.5).lineTo(rightMargin, lineY + 3.5).lineWidth(0.8).strokeColor('#0F2744').stroke();

      // ==========================================
      // 2. JUDUL DAN NOMOR SURAT
      // ==========================================
      const titleY = lineY + 18;
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#0F2744')
        .text(data.template?.headerTitle || 'SURAT IZIN', leftMargin, titleY, { width: contentWidth, align: 'center' });
      
      doc.font('Helvetica').fontSize(10).fillColor('#222222')
        .text(`Nomor: ${data.documentNumber}`, leftMargin, titleY + 16, { width: contentWidth, align: 'center' });

      // ==========================================
      // 3. PEMBUKA SURAT
      // ==========================================
      let currY = titleY + 38;
      doc.font('Helvetica').fontSize(9.5).fillColor('#111111').text(
        'Kepala Badan Pendapatan Daerah Provinsi Lampung, dengan ini memberikan izin kepada Pegawai Negeri Sipil / Pegawai Badan Pendapatan Daerah Provinsi Lampung tersebut di bawah ini:',
        leftMargin,
        currY,
        { width: contentWidth, align: 'justify', lineGap: 3 }
      );

      // ==========================================
      // 4. IDENTITAS PEGAWAI
      // ==========================================
      currY += 28;
      const colLabelX = leftMargin + 25;
      const colColonX = leftMargin + 140;
      const colValX = leftMargin + 150;
      const rowGap = 16;

      const employeeFields = [
        { label: 'Nama Lengkap', val: data.employee.name },
        { label: 'NIP', val: data.employee.nip },
        { label: 'Pangkat / Golongan', val: data.employee.rank },
        { label: 'Jabatan', val: data.employee.position },
        { label: 'Unit Kerja / Bidang', val: data.employee.departmentName || 'Badan Pendapatan Daerah Prov. Lampung' },
        { label: 'Ruangan / Subbagian', val: data.employee.roomName || '-' },
      ];

      doc.font('Helvetica').fontSize(9.5);
      for (const f of employeeFields) {
        doc.font('Helvetica-Bold').fillColor('#333333').text(f.label, colLabelX, currY);
        doc.font('Helvetica').fillColor('#111111').text(':', colColonX, currY);
        doc.font(f.label === 'Nama Lengkap' ? 'Helvetica-Bold' : 'Helvetica').fillColor('#111111').text(f.val, colValX, currY, { width: contentWidth - 160 });
        currY += rowGap;
      }

      // ==========================================
      // 5. KETERANGAN & PERIODE IZIN
      // ==========================================
      currY += 6;
      doc.font('Helvetica').fontSize(9.5).fillColor('#111111').text(
        `Untuk melaksanakan ${data.letterTypeName.toLowerCase()} terhitung mulai:`,
        leftMargin,
        currY,
        { width: contentWidth }
      );

      currY += 16;
      const formattedStart = format(new Date(data.startDate), "EEEE, d MMMM yyyy", { locale: localeId });
      const formattedEnd = format(new Date(data.endDate), "EEEE, d MMMM yyyy", { locale: localeId });

      const permitFields = [
        { label: 'Jenis Izin', val: data.letterTypeName },
        { label: 'Jangka Waktu', val: `${data.durationDays} (${terbilang(data.durationDays)}) hari kerja` },
        { label: 'Periode Pelaksanaan', val: `${formattedStart} s.d. ${formattedEnd}` },
        { label: 'Keperluan / Alasan', val: data.reason },
      ];

      if (data.destination) {
        permitFields.push({ label: 'Tempat / Lokasi', val: data.destination });
      }
      if (data.activityName) {
        permitFields.push({ label: 'Nama Kegiatan', val: data.activityName });
      }

      for (const p of permitFields) {
        doc.font('Helvetica-Bold').fillColor('#333333').text(p.label, colLabelX, currY);
        doc.font('Helvetica').fillColor('#111111').text(':', colColonX, currY);
        doc.font('Helvetica').fillColor('#111111').text(p.val, colValX, currY, { width: contentWidth - 160, lineGap: 2 });
        const textHeight = doc.heightOfString(p.val, { width: contentWidth - 160 });
        currY += Math.max(rowGap, textHeight + 4);
      }

      // Penutup
      currY += 6;
      doc.font('Helvetica').fontSize(9.5).fillColor('#111111').text(
        'Demikian Surat Izin ini diberikan untuk dapat dipergunakan sebagaimana mestinya dan kepada pegawai yang bersangkutan agar kembali bertugas tepat pada waktu yang telah ditetapkan.',
        leftMargin,
        currY,
        { width: contentWidth, align: 'justify', lineGap: 3 }
      );

      // ==========================================
      // 6. TANDA TANGAN ELEKTRONIK & VERIFIKASI QR
      // ==========================================
      currY += 28;

      // Approver 3: Kepala Badan
      const kabanApproval = data.approvals.find(a => a.roleCode === 'KEPALA_BADAN') || data.approvals[data.approvals.length - 1];
      const kabidApproval = data.approvals.find(a => a.roleCode === 'KEPALA_BIDANG');
      const karuanganApproval = data.approvals.find(a => a.roleCode === 'KEPALA_RUANGAN');

      // Left: Verification QR Code & Hash Checksum
      const qrDataUrl = await QRCode.toDataURL(data.verificationUrl, {
        margin: 1,
        width: 100,
        color: { dark: '#0F2744', light: '#FFFFFF' },
      });
      const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, '');
      const qrBuffer = Buffer.from(qrBase64, 'base64');

      const qrBoxX = leftMargin;
      const qrBoxY = currY;

      // QR Box Container
      doc.roundedRect(qrBoxX, qrBoxY, 195, 115, 4).lineWidth(0.8).strokeColor('#CBD5E1').stroke();
      doc.image(qrBuffer, qrBoxX + 6, qrBoxY + 8, { width: 75 });

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#0F2744')
        .text('VERIFIKASI DIGITAL BSrE', qrBoxX + 85, qrBoxY + 10, { width: 105 });
      doc.font('Helvetica').fontSize(6.5).fillColor('#475569')
        .text('Pindai QR Code untuk memeriksa keaslian surat izin melalui portal resmi BAPENDA Lampung.', qrBoxX + 85, qrBoxY + 22, { width: 105, lineGap: 1.5 });
      
      doc.font('Helvetica-Bold').fontSize(6).fillColor('#64748B')
        .text(`DOC ID: ${data.requestNumber}`, qrBoxX + 85, qrBoxY + 54);
      doc.font('Helvetica').fontSize(5.5).fillColor('#94A3B8')
        .text(`SHA256: ${data.documentHash.substring(0, 24)}...`, qrBoxX + 85, qrBoxY + 65, { width: 105 });

      // Endorsement trail (Catatan persetujuan berjenjang ringkas)
      doc.font('Helvetica-Bold').fontSize(6.5).fillColor('#0F2744').text('Catatan Persetujuan Berjenjang:', qrBoxX + 8, qrBoxY + 86);
      doc.font('Helvetica').fontSize(6).fillColor('#334155')
        .text(`✓ Ka. Ruangan: ${karuanganApproval ? 'Disetujui (' + format(new Date(karuanganApproval.signedAt), 'dd/MM/yyyy') + ')' : '-'}`, qrBoxX + 8, qrBoxY + 95)
        .text(`✓ Ka. Bidang: ${kabidApproval ? 'Disetujui (' + format(new Date(kabidApproval.signedAt), 'dd/MM/yyyy') + ')' : '-'}`, qrBoxX + 8, qrBoxY + 103);

      // Right: Pejabat Penandatangan Akhir (Kepala Badan)
      const signX = leftMargin + 225;
      const signWidth = contentWidth - 225;

      const dateStr = format(new Date(data.issueDate), "d MMMM yyyy", { locale: localeId });
      doc.font('Helvetica').fontSize(9).fillColor('#111111')
        .text(`Ditetapkan di: Bandar Lampung`, signX, currY)
        .text(`Pada tanggal: ${dateStr}`, signX, currY + 12);

      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#0F2744')
        .text('KEPALA BADAN PENDAPATAN DAERAH', signX, currY + 28, { width: signWidth })
        .text('PROVINSI LAMPUNG', signX, currY + 40, { width: signWidth });

      // Visual Certified E-Signature Stamp Box
      const stampY = currY + 54;
      doc.roundedRect(signX, stampY, signWidth, 48, 3).lineWidth(1).dash(2, { space: 2 }).strokeColor('#3B82F6').undash();
      doc.rect(signX + 2, stampY + 2, signWidth - 4, 44).fillColor('#EFF6FF').fill();

      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#1E40AF')
        .text('Ditandatangani Secara Elektronik Oleh:', signX + 6, stampY + 6, { width: signWidth - 12, align: 'center' });
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#0F2744')
        .text(kabanApproval ? kabanApproval.approverName : 'Saipul, S.Sos., M.I.P', signX + 6, stampY + 18, { width: signWidth - 12, align: 'center' });
      doc.font('Helvetica').fontSize(6.5).fillColor('#3B82F6')
        .text('Sertifikat BSrE BSSN ID: BSRE-BAPENDA-KABAN-001', signX + 6, stampY + 32, { width: signWidth - 12, align: 'center' });

      // Nama Pejabat & NIP
      const signBottomY = stampY + 54;
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#111111')
        .text(kabanApproval ? kabanApproval.approverName : 'Saipul, S.Sos., M.I.P', signX, signBottomY, { width: signWidth });
      
      const rankText = kabanApproval ? kabanApproval.approverPosition : 'Pembina Utama Madya (IV/d)';
      doc.font('Helvetica').fontSize(8.5).fillColor('#333333')
        .text(rankText, signX, signBottomY + 12, { width: signWidth });
      
      const nipText = kabanApproval ? `NIP. ${kabanApproval.approverNip}` : 'NIP. 197205141998031002';
      doc.font('Helvetica').fontSize(8.5).fillColor('#333333')
        .text(nipText, signX, signBottomY + 24, { width: signWidth });

      // Footer note
      doc.font('Helvetica').fontSize(7).fillColor('#94A3B8')
        .text(
          'UU ITE No. 11 Tahun 2008 Pasal 5 Ayat 1: "Informasi Elektronik dan/atau Dokumen Elektronik dan/atau hasil cetaknya merupakan alat bukti hukum yang sah."',
          leftMargin,
          pageWidth > 800 ? 760 : 790,
          { width: contentWidth, align: 'center' }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

function terbilang(n: number): string {
  const angka = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  if (n < 12) return angka[n];
  if (n < 20) return terbilang(n - 10) + ' belas';
  if (n < 100) return terbilang(Math.floor(n / 10)) + ' puluh ' + terbilang(n % 10);
  return n.toString();
}

