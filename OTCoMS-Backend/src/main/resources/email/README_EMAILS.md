OTCoMS — Email templates and usage
=================================

Where templates live
--------------------
- Templates are located under: `src/main/resources/email/templates/`
- Each template may have a `.txt` fallback and a `.html` version; the system prefers HTML when available.

Placeholder format
------------------
- Templates use placeholders in the form `{{key}}` (double curly braces).
- Example placeholders used in included templates: `{{traineeName}}`, `{{penaltyId}}`, `{{infractionId}}`, `{{issueDate}}`, `{{remarks}}`, `{{status}}`, `{{updatedByName}}`.

When templates are sent
----------------------
- penalty-issued — Sent when a penalty is created (automatic or manual).
- penalty-status-updated — Sent when the penalty's status changes (e.g., CLOSED, COMPLETED).
- memo-issued — Sent when a memo is created/attached to a penalty.
- showcause-issued — Sent when a show-cause notice is attached/issued.

EmailService notes
------------------
- The app contains `com.otcomsbackend.service.EmailService` which supports:
  - sendEmail(to, subject, text)
  - sendTemplatedEmail(to, subject, templateName, variables)
- `sendTemplatedEmail` looks up `email/templates/{templateName}.html` (preferred) and/or `.txt` and replaces placeholders using the `variables` map.

Sample payloads & guidance
--------------------------
1) Penalty created (JSON payload provided to the mailer)

{
  "to": "trainee@example.com",
  "subject": "Penalty issued — Infraction #123",
  "template": "penalty-issued",
  "variables": {
    "traineeName": "Alex Johnson",
    "infractionId": "123",
    "penaltyId": "9876",
    "penaltyType": "Suspension",
    "remarks": "3-day suspension",
    "issuedByName": "Course Proctor",
    "issueDate": "2025-12-01"
  }
}

2) Penalty status update

{
  "to": "trainee@example.com",
  "subject": "Penalty status updated",
  "template": "penalty-status-updated",
  "variables": {
    "traineeName": "Alex Johnson",
    "penaltyId": "9876",
    "status": "CLOSED",
    "remarks": "Completed",
    "updatedByName": "Course Proctor",
    "updatedDate": "2025-12-07"
  }
}

Best practices
--------------
- Send emails asynchronously (e.g., via a messaging queue or @Async) so user-facing APIs don't block on SMTP.
- Implement retries and dead-lettering for transient SMTP failures.
- Use a verified `from` and `reply-to` address; default configured value is `noreply@otcoms.example.com` in the EmailService.
- Keep templates short and include clear contact routes for appeals or questions.
