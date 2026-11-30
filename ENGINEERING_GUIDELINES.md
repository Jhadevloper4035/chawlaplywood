# Chawla Plywood Engineering Guidelines

This document describes the expected architecture and security, error-handling,
upload, and SEO practices for this Express and EJS project. It is a development
standard, not a claim that every feature described here is already implemented.

## Current project patterns

- The application uses Express, EJS, and MongoDB/Mongoose.
- Routes, controllers, models, request validators, middleware, and shared
  utilities have separate directories under `src/`.
- `src/config/seo.js` provides `buildSeo()` for page metadata.
- `src/errors/AppError.js`, `src/utils/asyncHandler.js`, and
  `src/middleware/errorHandler.js` provide shared error-handling patterns.
- No login/session authorization flow or upload middleware was found in the
  current application code. Add and test these controls before introducing
  protected administration or file-upload features.

## MVC and separation of responsibilities

Keep each layer focused:

- **Routes** (`src/routes/`): map HTTP methods and paths to middleware and
  controllers. Do not put database queries or business rules in route files.
- **Controllers** (`src/controllers/`): translate HTTP requests into calls to
  application logic and choose the response or view. Keep them small.
- **Models** (`src/models/`): define persisted data, schema constraints, and
  model-level behavior. Do not put HTTP response logic here.
- **Views** (`src/views/`): render escaped EJS templates. Keep database access
  and business rules out of templates.
- **Validators** (`src/validators/`): validate and normalize untrusted request
  input before a controller uses it. Validate route parameters, query strings,
  and request bodies as well as form fields.
- **Middleware** (`src/middleware/`): handle cross-cutting HTTP concerns such
  as authentication, authorization, validation, and error handling.
- **Services** (`src/services/`, when needed): hold reusable business workflows
  that coordinate models or external systems. Add this layer when logic is
  more than simple controller orchestration.
- **Utilities** (`src/utils/`): hold small, reusable, side-effect-light helper
  functions. Give helpers one clear responsibility; do not use this directory
  as a place for unrelated application workflows.
- **Configuration** (`src/config/`): read and validate environment settings.
  Keep secrets out of source control and browser-delivered files.

## Login, authentication, and authorization

Authentication establishes who the user is; authorization checks what that
user is allowed to do. Apply both on the server for every protected request.

- Protect administrative routes with authentication middleware, then apply
  role/permission checks for each action. Deny access by default; hiding a
  button or link is not authorization.
- Do not add open public administrator registration. Provision administrator
  accounts through a controlled process.
- Store passwords only as a strong, salted password hash using a maintained
  password-hashing library. Never log, email, or store plaintext passwords.
- Use server-side sessions with a production-appropriate session store. Set
  cookies `HttpOnly`, `Secure` in production, and an appropriate `SameSite`
  policy; use HTTPS in production.
- Rotate the session identifier after login or privilege changes. Invalidate
  the session on logout and when credentials or access are revoked.
- Rate-limit login and account-recovery attempts. Use generic login/recovery
  responses that do not reveal whether an account exists.
- Protect state-changing browser requests against CSRF. Validate and expire
  password-reset tokens, store them hashed, and make them single-use.
- Keep public submissions intentionally public only where the feature requires
  it; do not let that make administrative create, edit, or delete actions
  public.

## Application security

- Validate all untrusted input at the request boundary with the existing
  validator/middleware pattern. Enforce length, format, range, and allowed
  values; never trust client-side validation alone.
- Use Mongoose models and narrowly scoped queries. Do not pass raw request
  objects into database filters or updates. Allowlist fields that can be
  created or changed to prevent mass assignment.
- Keep EJS output escaping enabled for untrusted values. Avoid unescaped EJS
  output unless the value is trusted and safely sanitized for its exact use.
- Configure appropriate security headers, HTTPS, request/body size limits, and
  production cookie settings. Review proxy configuration before trusting
  forwarded headers.
- Store credentials and environment-specific secrets in deployment environment
  variables, not source files, logs, or client-side code. Validate required
  configuration at startup.
- Return only necessary data to clients. Avoid logging passwords, session IDs,
  tokens, or sensitive personal information.
- Keep dependencies maintained and review security advisories when changing
  them. Add controls through established, maintained packages rather than
  custom cryptography or security middleware.

## Safe file uploads

Do not add an upload route without explicit validation and storage controls.
Apply the following checks on the server before accepting a file:

1. Require authentication and authorization where the upload changes
   administrative or user-owned content.
2. Set strict request, file-size, and file-count limits. Reject unsupported
   files rather than silently accepting them.
3. Use an allowlist of extensions and expected content types for the feature.
   Do not rely on the client-supplied filename or `Content-Type` alone.
4. Verify file signatures (magic bytes) against the permitted formats. For
   images, decode with a maintained image library and preferably re-encode
   accepted images to a known safe format.
5. Generate a random server-side filename. Do not use the submitted filename
   as a filesystem path; prevent path traversal and filename collisions.
6. Store uploads outside executable application code and, when practical,
   outside the public web root. Serve them through controlled static/object
   storage settings that prevent execution and set safe content headers.
7. Scan files for malware when the file type and deployment environment
   warrant it. Clean up temporary or partially written files after failures.
8. Return a safe validation error to the user and log operational details
   without exposing filesystem paths or other sensitive internals.

The existing error middleware maps Multer errors, but that mapping alone does
not validate file contents or make an upload endpoint safe.

## Error handling

- Pass asynchronous route failures to the shared error middleware using
  `asyncHandler` or the project's established equivalent. Do not silently
  catch and ignore errors.
- Use `AppError` for expected, safe-to-report application failures, with an
  appropriate HTTP status. Let unexpected failures reach the centralized
  handler.
- Return a consistent response appropriate to the route (HTML for website
  pages and a documented JSON shape for API requests). Do not expose stack
  traces, database errors, paths, or secrets in production responses.
- Log unexpected errors with useful request context and a request/correlation
  ID, while redacting credentials, tokens, and sensitive user data.
- Handle validation, not-found, conflict, and server failures distinctly.
  Ensure failed requests cannot appear successful or leave partial uploads or
  database changes behind.

## SEO and accessible pages

Use `buildSeo()` from `src/config/seo.js` for rendered pages, and pass page
specific metadata from the controller:

- Give each indexable page a unique, accurate title and useful description.
- Set a canonical URL from the configured `SITE_URL`; use stable, preferred
  URLs and permanent redirects for obsolete routes.
- Set appropriate `robots` directives. Private/admin pages, login pages, and
  error pages should not be indexed. `noindex` is not a substitute for access
  control.
- Add structured data only when it accurately describes visible page content.
  Validate JSON-LD and do not invent ratings, prices, or business details.
- Give meaningful images descriptive alternative text; use empty alternative
  text for decorative images. Use semantic headings and descriptive links.
- Keep public pages crawlable and fast. Provide a sitemap and `robots.txt`
  that include only canonical public URLs; exclude private or duplicate pages.
- Check metadata, canonical URLs, structured data, mobile layout, and status
  codes when adding or changing public pages.

## Review checklist

Before merging a feature, verify:

- Routes call the appropriate validator and middleware before controllers.
- Protected operations enforce authentication and per-action authorization.
- Inputs are validated, database updates are allowlisted, and output is safely
  rendered.
- Uploads enforce size, count, type, content, filename, and storage checks.
- Expected and unexpected errors reach the centralized handler and do not
  expose internals.
- Public pages have correct page-specific SEO; private pages are protected and
  marked non-indexable.
- Relevant tests cover denied access, invalid input, upload rejection, error
  responses, and SEO output for the changed behavior.
