# ERP Knowledge Base — Deployment Checklist

**Baseline:** Milestone 16, 19 December 2026  
**Status:** Development backend prepared for Milestone 17 frontend integration. **Not approved for production.**

This is a working release-gate checklist, not a deployment authorization. Company IT/management must confirm infrastructure, security policy, retention, recovery targets and acceptance. See [Requirements](Requirements.md), [System Design](System-Design.md), [Database Design](Database-Design.md), [API Design](API-Design.md) and [Testing](Testing.md).

## 1. Prerequisites and release scope

- [x] Developer-reported final .NET 10 build succeeded.
- [x] Six local migrations listed without a pending marker; new integrity constraints enabled/trusted; recorded local consistency counts zero.
- [ ] Commit reviewed backend, migration and documents; record exact Git commit and build artifacts.
- [ ] Complete Tauri 2 + React + TypeScript + Tailwind implementation, role-based navigation, desktop packaging and integration.
- [ ] Complete deferred Milestone 12.10 search, 13.10 attachment and 15.9 audit/dashboard verification plus Milestone 16 security/transaction regression and end-to-end UI testing. Use disposable test data and record actual results; do not use production customers' data.
- [ ] Agree supported Windows/WebView2, .NET runtime and SQL Server versions/licensing, server resources, disk growth, network path and release window.
- PDF export and AI search remain outside MVP. No staged/resumable uploads, offline editing or automatic token refresh.

## 2. Hosting, secrets, network and transport

- [ ] Confirm Windows single-server assumption or revise key handling, logging and rate limiting for actual infrastructure.
- [ ] Set production environment (ASPNETCORE_ENVIRONMENT=Production; ensure no conflicting DOTNET_ENVIRONMENT), ConnectionStrings__DefaultConnection and Registration__WorkEmailDomain through controlled hosting configuration; never commit secrets, certificates/private keys, backups or credentials. Use approved secret storage; environment variables alone are not encrypted.
- [ ] Set AllowedHosts to approved hostname(s). Configure trusted TLS certificates and the actual HTTPS API binding; reject insecure HTTP and prevent unsecured public bindings. Do not disable client certificate validation.
- [ ] If IIS/reverse proxy terminates TLS, configure only trusted forwarded headers before HTTPS enforcement and rate limiting. Verify scheme and connection IP accuracy; do not trust arbitrary client headers.
- [ ] Allow only approved corporate LAN/VPN access. Restrict SQL Server to API service identity/authorized admins; no database credentials on desktop clients. Enforce SQL TLS (Encrypt=True;TrustServerCertificate=False) with a validated certificate. Provision a least-privilege service account, with schema migration privileges handled separately.
- [ ] Keep OpenAPI development-only; configure narrow necessary CORS origins during desktop integration, Tauri capability/CSP restrictions and HTTPS client URL. Do not use unrestricted credentials/CORS or bypass TLS to simplify integration.
- [ ] Establish a health/readiness check appropriate to the hosting infrastructure, monitoring and alerting.

## 3. Identity, key ring and client sessions

- [ ] Approve employee identity verification (company work domain alone is not proof), password policy (currently minimum 10 and composition rules; consider 15+ for password-only login), lockout, MFA/SSO requirements and manager bootstrap procedure. Run initial manager seeding only through the explicit CLI on approved infrastructure; never expose a public seed endpoint.
- [ ] Verify one-hour access token, account status, current role and security stamp checks. Revocation after deactivation/reactivation and stale-role rejection must pass tests.
- [ ] For single Windows host, set DataProtection__KeyDirectory to a dedicated absolute directory outside app publish/webroot/repo, e.g. C:\ProgramData\ErpKnowledgeBase\DataProtectionKeys. Restrict ACLs to the service identity and approved administrators; load the service user profile and use stable identity. Configured DPAPI protection is tied to the current Windows identity/machine; plan alternative certificate/key storage for non-Windows or multi-node deployments.
- [ ] Confirm key encryption, persistence after restart/redeploy, restricted access and recoverability. Do not delete live key files as routine maintenance. If keys cannot be restored under the correct protection context, create new keys and require fresh logins.
- [ ] Frontend keeps credentials out of URLs/logs and persistent unprotected browser storage; clear local tokens on logout. No server-side logout/refresh endpoint exists. Handle 401, 403 and other errors safely.
- [ ] Verify IP-based authentication limits (login 20/min, registration 5/10 min) and per-instance upload/download concurrency (2/6) with actual workload, shared IP/proxy topology and client throttling.

## 4. Attachment security — mandatory release blocker

- [ ] Integrate company-approved antivirus/sandbox scanning before accepting files into the production database or serving them. No scanner is implemented at Milestone 16. Fail closed on unsafe content, scan error or scanner unavailability; scan existing attachments before production transfer/use. Do not enable production attachment functionality until scanning and access verification pass.
- [ ] Verify allowlist, MIME type, signatures, filename safety, Office archive/image parser resource limits and preview/download authorizations. Basic signatures and checksums are not malware detection. Consider content disarm/reconstruction for applicable formats as required by IT.
- [ ] Confirm SQL/text are not automatically executed; untrusted documentation and filenames are escaped in UI, never injected as raw HTML. No external/public scanning service without company approval.
- [ ] Monitor 10 MiB/file, 10 files and 50 MiB/revision totals, 60 MiB request limit, actual hosting/form limits, buffered memory/temp disk, SQL transaction log and backup growth. Adjust reviewed settings only after load tests.

## 5. Logging and audit

- [ ] Deploy appsettings.Production.json (framework/EF warnings and application information); preserve diagnostic logs through the host with access restrictions, rotation, retention, alerting and trace-ID correlation. Do not enable EF sensitive-data logging or log passwords/tokens/raw file content/request bodies.
- [ ] Manager-visible AuditLogs are business activity records, not a complete security-monitoring or tamper-proof trail. Protect privileged database/audit access; agree retention and monitoring of authentication failures/security events with IT.

## 6. Backup and recovery

Suggested starting policy (not an approved SLA): daily full backup; hourly transaction log backup if using Full recovery model and a valid log backup chain; seven daily and four weekly copies; monthly restore rehearsal and pre-migration backups. Confirm recovery point/time objectives, SQL Server edition/features, schedule and operational owner. Encrypt/protect backups, restrict access, store separate copies and test actual restoration. Protect encryption keys/certificates needed for backup recovery.

- [ ] Schedule backups and verify job failures are alerted. SQL backups contain attachments and metadata, accounts, revisions, requests, notifications, audit entries, dictionary and migration history.
- [ ] Separately protect configuration and platform/key material; Git history stores source/migrations, not database state or secrets. DPAPI key recovery is not guaranteed merely by copying XML files; verify recovery under the correct machine/identity or reset sessions.
- [ ] Rehearse restore into an isolated compatible environment; verify relational data, sample binary/checksum retrieval, authorization and migration state; record elapsed recovery and actual data loss.
- [ ] Document rollback: stop writes during cutover, capture verified pre-deploy backup, restore or use a reviewed corrective migration if needed, redeploy compatible version, validate and reopen access. Never blindly roll back schema over newer data.

## 7. Final approval

- [ ] Verify all release gates, application build/package, production smoke checks and evidence from authorized testers.
- [ ] Document known limitations and approved exceptions; do not waive attachment scanning or independent backend security/integration validation.
- [ ] Confirm IT deployment approval, manager acceptance, support owner, user training and controlled rollout. Do not use this checklist as proof of completed production security or recovery tests.

## References

- [ASP.NET Core file uploads and security](https://learn.microsoft.com/aspnet/core/mvc/models/file-uploads)
- [ASP.NET Core Data Protection configuration](https://learn.microsoft.com/aspnet/core/security/data-protection/configuration/overview)
- [ASP.NET Core HTTPS](https://learn.microsoft.com/aspnet/core/security/enforcing-ssl)
- [SQL Server backup and restore](https://learn.microsoft.com/sql/relational-databases/backup-restore/back-up-and-restore-of-sql-server-databases)
