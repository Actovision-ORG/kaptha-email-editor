# Security Policy

## Supported versions

| Version | Supported                |
| ------- | ------------------------ |
| 4.x     | Yes                      |
| < 4.0   | No (please upgrade to 4) |

## Reporting a vulnerability

Please **don't** report security issues in public GitHub issues, discussions or pull requests.

Report them privately through
[GitHub's private vulnerability reporting](https://github.com/Actovision-ORG/kaptha-email-editor/security/advisories/new)
("Security" tab, then "Report a vulnerability"). If you can't use GitHub, email
**hello@kaptha.com** with "SECURITY" in the subject.

Please include:

- the affected version(s)
- a description of the issue and its impact
- steps to reproduce, ideally with a minimal design JSON or code sample
- any suggested fix

We aim to acknowledge reports within 3 working days and to keep you updated until
the issue is resolved. Once a fix is released we'll publish a security advisory,
crediting you unless you prefer to stay anonymous.

## Scope

Areas we're especially interested in:

- HTML or script injection through design JSON, rich text, the HTML block, or exported HTML/MJML
- Bypasses of the built-in sanitization (`sanitizeHtml`, `sanitizeRichText`)
- Bypasses of the URL validation used for `mjmlApiEndpoint` requests (`validateUrl`, `safeFetch`)

Exported email HTML contains the content and links your users put into the editor.
If you render designs from untrusted users, treat the exported HTML as untrusted too.
