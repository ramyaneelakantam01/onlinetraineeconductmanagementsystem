

package com.otcomsbackend.service;

import com.itextpdf.io.image.ImageDataFactory;
import com.itextpdf.kernel.events.Event;
import com.itextpdf.kernel.events.IEventHandler;
import com.itextpdf.kernel.events.PdfDocumentEvent;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfPage;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.geom.Rectangle;
import com.itextpdf.layout.Canvas;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PdfService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd.MM.yyyy");

    // ========================== PUBLIC API ==========================
    public byte[] generateMemoPdf(Map<String, String> v) {

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);
        document.setMargins(30, 36, 50, 36);

        pdfDoc.addEventHandler(PdfDocumentEvent.END_PAGE, new FooterHandler());

        addLogoHeader(document);
        addInstituteHeader(document);
        addMemoMeta(document, v);

        addBodyIntro(document, v);

        addSection(document, "Trainee Details", new String[][] {
                { "Name", v.get("traineeName") },
                { "Email", v.get("traineeEmail") },
                { "Phone", v.get("traineePhone") }
        });

        addSection(document, "Infraction Details", new String[][] {
                { "ID", v.get("infractionId") },
                { "Remarks", v.get("infractionRemarks") },
                { "Category", v.get("categoryName") },
                { "Type", v.get("typeName") },
                { "Incident Time", v.get("incidentTime") },
                { "Created Time", v.get("infractionCreated") }
        });

        addSection(document, "Penalty Details", new String[][] {
                { "ID", v.get("penaltyId") },
                { "Type", v.get("penaltyType") },
                { "Status", v.get("status") },
                { "Remarks", v.get("remarks") },
                { "Issued By", v.get("issuedByName") },
                { "Created Time", v.get("createdTime") }
        });

        addSection(document, "Memo Details", new String[][] {
                { "ID", v.get("memoId") },
                { "Status", v.get("memoStatus") },
                { "Subject", v.get("memoSubject") },
                { "Issue Date", v.get("memoIssueDate") }
        });

        addClosing(document, v);

        document.close();
        return baos.toByteArray();
    }

    // ========================== HEADER ==========================
    private void addLogoHeader(Document document) {
        try {
            ClassPathResource leftLogoRes = new ClassPathResource("static/images/logo2.png");
            ClassPathResource rightLogoRes = new ClassPathResource("static/images/logo1.png");

            Table table = new Table(new float[] { 1, 8, 1 });
            table.setWidth(UnitValue.createPercentValue(100));
            table.setBorder(Border.NO_BORDER);

            table.addCell(createLogoCell(leftLogoRes, TextAlignment.LEFT));
            table.addCell(new Cell().setBorder(Border.NO_BORDER).setPadding(0));
            table.addCell(createLogoCell(rightLogoRes, TextAlignment.RIGHT));

            document.add(table);
            document.add(new Paragraph().setMarginBottom(8));

        } catch (Exception ignored) {
        }
    }

    private static final float LOGO_HEIGHT = 40f;

    private Cell createLogoCell(ClassPathResource res, TextAlignment align) throws IOException {

        Cell cell = new Cell()
                .setBorder(Border.NO_BORDER)
                .setPadding(0)
                .setMargin(0)
                .setTextAlignment(align)
                .setVerticalAlignment(
                        com.itextpdf.layout.properties.VerticalAlignment.MIDDLE);

        if (res.exists()) {
            Image img = new Image(ImageDataFactory.create(res.getURL()));

            img.scaleToFit(500, LOGO_HEIGHT);
            img.setHeight(LOGO_HEIGHT);

            // 👇 THIS is what pushes it to the extreme edge
            if (align == TextAlignment.RIGHT) {
                img.setHorizontalAlignment(com.itextpdf.layout.properties.HorizontalAlignment.RIGHT);
            } else {
                img.setHorizontalAlignment(com.itextpdf.layout.properties.HorizontalAlignment.LEFT);
            }

            cell.add(img);
        }

        return cell;
    }

    private void addInstituteHeader(Document document) {
        document.add(title("10000 coders", 15));
       // document.add(center("Government of Telangana", 11));
        document.add(center(
                "metro station, mig 214, Rd Number 1, behind kphb, Kukatpally Housing Board Colony, K P H B Phase 1, Kukatpally, Hyderabad, Telangana 500072", 9));
        document.add(center(
                "Phone: +063056 93431 | Email: 10000coders@gmail.com", 9));

        document.add(new Paragraph().setMarginBottom(10));

        document.add(title("OTCoMS – Online Trainee Conduct Management System", 13));
        document.add(center("Professional Development Program for Trainee Officers", 11)
                .setMarginBottom(14));
    }

    private void addMemoMeta(Document document, Map<String, String> v) {
        String memoNo = "T1/" + v.get("memoId") + "/2025/PDP-2025";
        document.add(new Paragraph("Memo No: " + memoNo + "    Date: " + LocalDate.now().format(DATE_FMT))
                .setTextAlignment(TextAlignment.RIGHT)
                .setFontSize(9)
                .setMarginBottom(10));

        document.add(new Paragraph("Sub: PDP for TO – 2025 – " + v.get("categoryName") + " – Reg.")
                .setBold()
                .setFontSize(11)
                .setMarginBottom(6));

        document.add(new Paragraph(
                "Ref: Instructions of the Special Foundation Course and Course Manual – Shistachar")
                .setFontSize(9)
                .setMarginBottom(12));
        document.add(new Paragraph("***")
                .setTextAlignment(TextAlignment.CENTER));
        document.add(new Paragraph(""));
    }

    // ========================== BODY ==========================
    private void addBodyIntro(Document document, Map<String, String> v) {
        document.add(new Paragraph("Dear " + v.get("traineeName") + ",")
                .setFontSize(11)
                .setMarginBottom(6));

        document.add(new Paragraph(
                "You have been issued a penalty for the infraction detailed below under the OTCoMS governance matrix. "
                        + "This memo serves as an official notice. Please review the information carefully and acknowledge receipt.")
                .setFontSize(11)
                .setMarginBottom(12));
    }

    private void addSection(Document document, String title, String[][] data) {

        document.add(new Paragraph(title)
                .setBold()
                .setFontSize(12)
                .setMarginBottom(6));

        Table table = new Table(UnitValue.createPercentArray(new float[] { 1, 2 }))
                .useAllAvailableWidth();

        for (String[] row : data) {
            table.addCell(labelCell(row[0]));
            table.addCell(valueCell(row[1]));
        }

        document.add(table);
        document.add(new Paragraph().setMarginBottom(12));
    }

    private Cell labelCell(String text) {
        return new Cell()
                .add(new Paragraph(text).setBold().setFontSize(10))
                .setPadding(5);
    }

    private Cell valueCell(String text) {
        return new Cell()
                .add(new Paragraph(text != null ? text : "").setFontSize(10))
                .setPadding(5);
    }

    // ========================== CLOSING ==========================
    private void addClosing(Document document, Map<String, String> v) {

        document.add(new Paragraph(
                "You have been issued a memo as part of this penalty. Please acknowledge receipt of this memo by visiting the OTCoMS portal.")
                .setFontSize(11));
        document.add(new Paragraph(""));
        document.add(new Paragraph("Instructions: Enter your Trainee ID and Memo ID (" + v.get("memoId")
                + ") to acknowledge the memo.")
                .setFontSize(11));
        document.add(new Paragraph(""));
        document.add(new Paragraph("If you have any questions, contact your course proctor.")
                .setFontSize(11)
                .setMarginBottom(10));

        document.add(new Paragraph("Regards,").setFontSize(11));
        document.add(new Paragraph("OTCoMS Team").setFontSize(10).setBold());
        document.add(new Paragraph("10000 coders").setFontSize(10));

        // Add signature image above the line
        try {
            ClassPathResource signRes = new ClassPathResource("static/images/sign.png");
            if (signRes.exists()) {
                Image signImg = new Image(ImageDataFactory.create(signRes.getURL()));
                signImg.setHeight(18f); // Decreased height
                signImg.setHorizontalAlignment(com.itextpdf.layout.properties.HorizontalAlignment.RIGHT);
                signImg.setMarginTop(12);
                document.add(signImg);
            }
        } catch (Exception ignored) {
        }

        document.add(new Paragraph("\n_____________")
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginTop(-20));

        document.add(new Paragraph("Authorized Signature")
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginTop(-6)
                .setFontSize(9));
    }

    // ========================== FOOTER ==========================
    private static class FooterHandler implements IEventHandler {
        @Override
        public void handleEvent(Event event) {
            PdfDocumentEvent docEvent = (PdfDocumentEvent) event;
            PdfPage page = docEvent.getPage();
            Rectangle rect = page.getPageSize();

            Canvas canvas = new Canvas(page, rect);
            canvas.showTextAligned(
                    new Paragraph("Page " + docEvent.getDocument().getPageNumber(page))
                            .setFontSize(9),
                    rect.getWidth() / 2,
                    20,
                    TextAlignment.CENTER);
            canvas.close();
        }
    }

    // ========================== HELPERS ==========================
    private Paragraph title(String text, int size) {
        return new Paragraph(text)
                .setBold()
                .setFontSize(size)
                .setTextAlignment(TextAlignment.CENTER);
    }

    private Paragraph center(String text, int size) {
        return new Paragraph(text)
                .setFontSize(size)
                .setTextAlignment(TextAlignment.CENTER);
    }
}