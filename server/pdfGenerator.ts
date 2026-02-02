import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Analysis } from '../drizzle/schema';

interface ReportData {
  analysis: Analysis;
  userName: string;
  resumeFileName: string;
  cisStates: Array<{
    passNumber: number;
    passName: string;
    output: string;
    metadata: Record<string, any>;
  }>;
}

/**
 * Generate a pixel-perfect PDF report for career analysis
 * Styled as a compelling narrative with actionable advice
 */
export async function generateAnalysisReportPDF(data: ReportData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  // Brand colors (StayRelevant blue theme)
  const brandBlue = rgb(0.2, 0.4, 0.8);
  const darkGray = rgb(0.2, 0.2, 0.2);
  const lightGray = rgb(0.95, 0.95, 0.95);
  const white = rgb(1, 1, 1);
  
  // Load fonts
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  
  // Page dimensions
  const pageWidth = 595; // A4 width in points
  const pageHeight = 842; // A4 height in points
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;
  
  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let yPosition = pageHeight - margin;
  
  // Helper: Add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition - requiredSpace < margin) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      yPosition = pageHeight - margin;
      return true;
    }
    return false;
  };
  
  // Helper: Draw text with word wrap
  const drawWrappedText = (
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    fontSize: number,
    font: any,
    color: any
  ): number => {
    // Replace newlines with spaces for single-line processing
    const cleanText = text.replace(/\n/g, ' ');
    const words = cleanText.split(' ');
    let line = '';
    let lineHeight = fontSize * 1.5;
    let currentY = y;
    
    for (const word of words) {
      const testLine = line + word + ' ';
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);
      
      if (testWidth > maxWidth && line !== '') {
        currentPage.drawText(line.trim(), {
          x,
          y: currentY,
          size: fontSize,
          font,
          color,
        });
        line = word + ' ';
        currentY -= lineHeight;
        checkPageBreak(lineHeight + 20);
      } else {
        line = testLine;
      }
    }
    
    if (line.trim() !== '') {
      currentPage.drawText(line.trim(), {
        x,
        y: currentY,
        size: fontSize,
        font,
        color,
      });
      currentY -= lineHeight;
    }
    
    return currentY;
  };
  
  // ========== COVER PAGE ==========
  // Title
  currentPage.drawText('Career Intelligence Report', {
    x: margin,
    y: yPosition,
    size: 32,
    font: boldFont,
    color: brandBlue,
  });
  yPosition -= 50;
  
  // Subtitle
  currentPage.drawText('Stay Relevant in the Age of AI', {
    x: margin,
    y: yPosition,
    size: 16,
    font: italicFont,
    color: darkGray,
  });
  yPosition -= 80;
  
  // User info box
  currentPage.drawRectangle({
    x: margin,
    y: yPosition - 80,
    width: contentWidth,
    height: 100,
    color: lightGray,
  });
  
  currentPage.drawText(`Prepared for: ${data.userName}`, {
    x: margin + 20,
    y: yPosition - 30,
    size: 14,
    font: boldFont,
    color: darkGray,
  });
  
  currentPage.drawText(`Resume: ${data.resumeFileName}`, {
    x: margin + 20,
    y: yPosition - 50,
    size: 12,
    font: regularFont,
    color: darkGray,
  });
  
  currentPage.drawText(`Generated: ${new Date(data.analysis.startedAt).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}`, {
    x: margin + 20,
    y: yPosition - 70,
    size: 12,
    font: regularFont,
    color: darkGray,
  });
  
  yPosition -= 150;
  
  // AI-Readiness Score (if available)
  const aiReadinessState = data.cisStates.find(s => s.passNumber === 3);
  if (aiReadinessState?.metadata?.aiReadinessScore) {
    const score = aiReadinessState.metadata.aiReadinessScore;
    
    // Score circle
    const circleX = pageWidth / 2;
    const circleY = yPosition - 80;
    const circleRadius = 60;
    
    // Outer circle
    currentPage.drawCircle({
      x: circleX,
      y: circleY,
      size: circleRadius,
      borderColor: brandBlue,
      borderWidth: 8,
    });
    
    // Score text
    currentPage.drawText(score.toString(), {
      x: circleX - (score >= 100 ? 30 : score >= 10 ? 20 : 10),
      y: circleY - 15,
      size: 48,
      font: boldFont,
      color: brandBlue,
    });
    
    currentPage.drawText('AI-Readiness Score', {
      x: circleX - 70,
      y: circleY - 120,
      size: 14,
      font: regularFont,
      color: darkGray,
    });
    
    yPosition -= 200;
  }
  
  // ========== NEW PAGE: TABLE OF CONTENTS ==========
  currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  yPosition = pageHeight - margin;
  
  currentPage.drawText('Table of Contents', {
    x: margin,
    y: yPosition,
    size: 24,
    font: boldFont,
    color: brandBlue,
  });
  yPosition -= 40;
  
  const sections = [
    '1. Executive Summary',
    '2. Your Professional Profile',
    '3. Career Trajectory Analysis',
    '4. AI-Readiness Assessment',
    '5. Gap Analysis & Pivot Opportunities',
    '6. Industry Landscape',
    '7. Your Action Plan',
    '8. Final Synthesis',
  ];
  
  sections.forEach(section => {
    currentPage.drawText(section, {
      x: margin + 20,
      y: yPosition,
      size: 14,
      font: regularFont,
      color: darkGray,
    });
    yPosition -= 30;
  });
  
  // ========== CONTENT PAGES ==========
  const sectionMapping = [
    { passNumber: 7, title: '1. Executive Summary', description: 'Your career at a glance' },
    { passNumber: 1, title: '2. Your Professional Profile', description: 'Skills and behavioral traits analysis' },
    { passNumber: 2, title: '3. Career Trajectory Analysis', description: 'Where you\'ve been and where you\'re heading' },
    { passNumber: 3, title: '4. AI-Readiness Assessment', description: 'Your positioning in the AI age' },
    { passNumber: 4, title: '5. Gap Analysis & Pivot Opportunities', description: 'What\'s missing and where you can go' },
    { passNumber: 5, title: '6. Industry Landscape', description: 'Trends aligned with your profile' },
    { passNumber: 6, title: '7. Your Action Plan', description: 'Prioritized, actionable recommendations' },
  ];
  
  for (const section of sectionMapping) {
    const cisState = data.cisStates.find(s => s.passNumber === section.passNumber);
    if (!cisState) continue;
    
    // New page for each section
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    yPosition = pageHeight - margin;
    
    // Section header with blue bar
    currentPage.drawRectangle({
      x: margin,
      y: yPosition - 35,
      width: contentWidth,
      height: 40,
      color: brandBlue,
    });
    
    currentPage.drawText(section.title, {
      x: margin + 15,
      y: yPosition - 25,
      size: 20,
      font: boldFont,
      color: white,
    });
    
    yPosition -= 50;
    
    // Section description
    currentPage.drawText(section.description, {
      x: margin,
      y: yPosition,
      size: 12,
      font: italicFont,
      color: darkGray,
    });
    
    yPosition -= 30;
    
    // Section content
    const content = cisState.output || 'Analysis in progress...';
    const paragraphs = content.split('\n\n');
    
    for (const paragraph of paragraphs) {
      if (paragraph.trim() === '') continue;
      
      checkPageBreak(100);
      
      // Check if it's a heading (starts with ##)
      if (paragraph.trim().startsWith('##')) {
        yPosition -= 10;
        const heading = paragraph.replace(/^##\s*/, '').trim();
        currentPage.drawText(heading, {
          x: margin,
          y: yPosition,
          size: 16,
          font: boldFont,
          color: brandBlue,
        });
        yPosition -= 30;
      } else {
        yPosition = drawWrappedText(
          paragraph.trim(),
          margin,
          yPosition,
          contentWidth,
          11,
          regularFont,
          darkGray
        );
        yPosition -= 20;
      }
    }
  }
  
  // ========== FOOTER ON ALL PAGES ==========
  const pages = pdfDoc.getPages();
  pages.forEach((page: any, index: number) => {
    if (index === 0) return; // Skip cover page
    
    page.drawText(`Page ${index + 1} of ${pages.length}`, {
      x: pageWidth / 2 - 30,
      y: 20,
      size: 9,
      font: regularFont,
      color: rgb(0.5, 0.5, 0.5),
    });
    
    page.drawText('StayRelevant Career Intelligence Report', {
      x: margin,
      y: 20,
      size: 9,
      font: italicFont,
      color: rgb(0.5, 0.5, 0.5),
    });
  });
  
  return await pdfDoc.save();
}
