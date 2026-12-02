import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function generateDonationReceiptPdf(input: {
  receiptNumber: string;
  referenceCode: string;
  donorName: string;
  donorEmail: string;
  donorPhone?: string | null;
  donorPan?: string | null;
  amountInr: number;
  purpose: string;
  issuedAt: Date;
  financialYear: string;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 420]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const forest = rgb(0.106, 0.263, 0.196); // #1b4332
  const dark = rgb(0.075, 0.192, 0.141); // #133124
  const muted = rgb(0.29, 0.4, 0.35);
  const gold = rgb(0.74, 0.57, 0.22);

  // Header band
  page.drawRectangle({ x: 0, y: 345, width: 595, height: 75, color: forest });
  page.drawText("AYKON FOUNDATION TRUST (R)", {
    x: 36,
    y: 386,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("ONE EARTH • ONE FAMILY • ONE FUTURE", {
    x: 36,
    y: 366,
    size: 9,
    font: fontBold,
    color: gold,
  });
  page.drawText("OFFICIAL DONATION RECEIPT", {
    x: 395,
    y: 376,
    size: 11,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  // Receipt metadata
  const rows: Array<[string, string]> = [
    ["Receipt Number:", input.receiptNumber],
    ["Transaction Ref:", input.referenceCode],
    ["Financial Year:", input.financialYear],
    ["Date of Issue:", input.issuedAt.toISOString().slice(0, 10)],
    ["Donor Name:", input.donorName],
    ["Donor Email:", input.donorEmail],
    ["Phone:", input.donorPhone || "N/A"],
    ["PAN:", input.donorPan || "Not Provided"],
    ["Donation Purpose:", input.purpose],
    ["Amount Received:", `INR ${input.amountInr.toLocaleString("en-IN")}.00`],
  ];

  let y = 310;
  for (const [label, value] of rows) {
    page.drawText(label, { x: 36, y, size: 10.5, font: fontBold, color: muted });
    page.drawText(value, { x: 180, y, size: 10.5, font: fontRegular, color: dark });
    y -= 23;
  }

  page.drawLine({
    start: { x: 36, y: 68 },
    end: { x: 559, y: 68 },
    thickness: 1,
    color: rgb(0.84, 0.91, 0.86),
  });

  page.drawText(
    "Thank you for your generous contribution toward a greener, kinder, and more sustainable world.",
    { x: 36, y: 46, size: 9.5, font: fontRegular, color: muted }
  );
  page.drawText("This is a system-generated receipt verified by AYKON Foundation Trust (R).", {
    x: 36,
    y: 30,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });

  return pdfDoc.save();
}

export async function generateCertificatePdf(input: {
  title: string;
  recipientName: string;
  subtitle: string;
  certificateCode: string;
  issuedAt: Date;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // Landscape A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const forest = rgb(0.106, 0.263, 0.196);
  const gold = rgb(0.74, 0.57, 0.22);
  const dark = rgb(0.075, 0.192, 0.141);

  page.drawRectangle({
    x: 24,
    y: 24,
    width: 794,
    height: 547,
    borderColor: forest,
    borderWidth: 4,
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: 774,
    height: 527,
    borderColor: gold,
    borderWidth: 1.5,
  });

  page.drawText("AYKON FOUNDATION TRUST (R)", {
    x: 265,
    y: 500,
    size: 20,
    font: fontBold,
    color: forest,
  });
  page.drawText("ONE EARTH • ONE FAMILY • ONE FUTURE", {
    x: 305,
    y: 478,
    size: 10,
    font: fontBold,
    color: gold,
  });

  page.drawText(input.title.toUpperCase(), {
    x: 220,
    y: 410,
    size: 26,
    font: fontBold,
    color: dark,
  });

  page.drawText("This certificate is proudly presented to", {
    x: 305,
    y: 360,
    size: 13,
    font: fontRegular,
    color: dark,
  });

  page.drawText(input.recipientName, {
    x: 260,
    y: 305,
    size: 28,
    font: fontBold,
    color: forest,
  });

  page.drawText(input.subtitle, {
    x: 150,
    y: 250,
    size: 13,
    font: fontRegular,
    color: dark,
  });

  page.drawText(`Certificate ID: ${input.certificateCode}`, {
    x: 70,
    y: 78,
    size: 10,
    font: fontBold,
    color: forest,
  });
  page.drawText(`Issued On: ${input.issuedAt.toISOString().slice(0, 10)}`, {
    x: 620,
    y: 78,
    size: 10,
    font: fontBold,
    color: forest,
  });

  return pdfDoc.save();
}
