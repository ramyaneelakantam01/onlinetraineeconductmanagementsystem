package com.otcomsbackend.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.util.StreamUtils;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.core.io.ByteArrayResource;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String text) {

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        message.setFrom("OTCoMS - CGG <neelakantamramya01@gmail.com@gmail.com>");

        mailSender.send(message);
    }

    /**
     * Send an email using a simple template. Template files live under
     * src/main/resources/email/templates/{name}.txt and optionally {name}.html.
     * Placeholders in templates use the format {{key}} and are replaced using the
     * provided map.
     */
    public void sendTemplatedEmail(String to, String subject, String templateName, Map<String, String> variables) {
        try {
            // load templates (html preferred, fall back to text)
            ClassPathResource htmlRes = new ClassPathResource("email/templates/" + templateName + ".html");
            ClassPathResource txtRes = new ClassPathResource("email/templates/" + templateName + ".txt");

            String html = null;
            String text = null;

            if (htmlRes.exists()) {
                html = StreamUtils.copyToString(htmlRes.getInputStream(), StandardCharsets.UTF_8);
            }

            if (txtRes.exists()) {
                text = StreamUtils.copyToString(txtRes.getInputStream(), StandardCharsets.UTF_8);
            }

            // apply replacements
            if (html != null) {
                for (Map.Entry<String, String> e : variables.entrySet()) {
                    html = html.replace("{{" + e.getKey() + "}}", e.getValue() == null ? "" : e.getValue());
                }
            }

            if (text != null) {
                for (Map.Entry<String, String> e : variables.entrySet()) {
                    text = text.replace("{{" + e.getKey() + "}}", e.getValue() == null ? "" : e.getValue());
                }
            }

            // send
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom("OTCoMS - CGG <noreply@otcoms.example.com>");
            helper.setPriority(1);

            if (html != null) {
                // set html text and plain fallback
                helper.setText(text == null ? stripHtml(html) : text, html);
            } else if (text != null) {
                helper.setText(text, false);
            } else {
                // nothing found - send a short message
                helper.setText("(no template found)", false);
            }

            mailSender.send(mimeMessage);

        } catch (IOException | MessagingException ex) {
            // log and swallow for now — mail failures should be handled by caller or async
            // background job
            System.err.println("Failed to send templated email: " + ex.getMessage());
        }
    }

    /**
     * Send an email using a simple template with PDF attachment.
     */
    public void sendTemplatedEmailWithAttachment(String to, String subject, String templateName,
            Map<String, String> variables, byte[] attachmentData, String attachmentName, String attachmentMimeType) {
        try {
            // load templates (html preferred, fall back to text)
            ClassPathResource htmlRes = new ClassPathResource("email/templates/" + templateName + ".html");
            ClassPathResource txtRes = new ClassPathResource("email/templates/" + templateName + ".txt");

            String html = null;
            String text = null;

            if (htmlRes.exists()) {
                html = StreamUtils.copyToString(htmlRes.getInputStream(), StandardCharsets.UTF_8);
            }

            if (txtRes.exists()) {
                text = StreamUtils.copyToString(txtRes.getInputStream(), StandardCharsets.UTF_8);
            }

            // apply replacements
            if (html != null) {
                for (Map.Entry<String, String> e : variables.entrySet()) {
                    html = html.replace("{{" + e.getKey() + "}}", e.getValue() == null ? "" : e.getValue());
                }
            }

            if (text != null) {
                for (Map.Entry<String, String> e : variables.entrySet()) {
                    text = text.replace("{{" + e.getKey() + "}}", e.getValue() == null ? "" : e.getValue());
                }
            }

            // send
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom("OTCoMS - CGG <noreply@otcoms.example.com>");
            helper.setPriority(1);

            if (html != null) {
                // set html text and plain fallback
                helper.setText(text == null ? stripHtml(html) : text, html);
            } else if (text != null) {
                helper.setText(text, false);
            } else {
                // nothing found - send a short message
                helper.setText("(no template found)", false);
            }

            // add attachment
            if (attachmentData != null && attachmentName != null) {
                helper.addAttachment(attachmentName, new ByteArrayResource(attachmentData), attachmentMimeType);
            }

            mailSender.send(mimeMessage);

        } catch (IOException | MessagingException ex) {
            // log and swallow for now — mail failures should be handled by caller or async
            // background job
            System.err.println("Failed to send templated email with attachment: " + ex.getMessage());
        }
    }

    private String stripHtml(String html) {
        // naive strip — fine for fallback text
        return html.replaceAll("<[^>]*>", "").replaceAll("\\s+", " ").trim();
    }
}