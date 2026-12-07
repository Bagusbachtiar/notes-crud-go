Instead of tracking my job hunt in a spreadsheet, I built my own full-stack Job Application Tracker in Go (Golang).
Coming from a PHP/Laravel background, I wanted to see what it takes to build a fast, framework-free REST API using only Go's standard library (net/http) and pgxpool connected to a cloud Neon Postgres database.
To make it production-ready, I also set up a full CI pipeline:
• Multi-stage Docker build packaging the compiled Linux binary and static frontend into a tiny ~15 MB Alpine image.
• GitHub Actions workflow that automatically runs go vet, unit tests (go test), binary compilation, and Docker image verification on every git push.
What I actually had to figure out on this build:
• Designing a full CRUD REST API (GET, POST, PUT, DELETE) using Go's built-in ServeMux routing and r.PathValue().
• Debugging real-world Postgres issues—like handling NULL scans safely with COALESCE and resolving prepared-statement conflicts (QueryExecModeSimpleProtocol) with Neon's PgBouncer connection pooler.
• Building a clean, zero-dependency dark-mode dashboard (HTML/CSS/Vanilla JS) to filter application statuses, search roles, and update stages inline.
Next up: deploying this container to AWS EC2 and wiring up automated Continuous Deployment (CD).
If you're hiring for Backend or Full-Stack Developer roles (Go / PHP / Laravel), I'd love to connect!
#golang #backend #cicd #docker #buildinpublic #softwareengineering

Suggested Screenshot to Attach

Attach a split screenshot (or 2-image carousel):
1. Your dark-mode Job Applications dashboard showing your stats cards and table (blur out any sensitive recruiter notes if needed).
2. Your green ✅ GitHub Actions CI run (Go CI & Docker Build / build-and-test) showing all steps passing.