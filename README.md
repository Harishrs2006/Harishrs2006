<img src="assets/hero.svg" width="100%" alt="Harish R S, software engineer" />

I design, build and operate production software, and I fix hard bugs in open source infrastructure projects. I care about correctness, security and code that is easy to maintain.

<img src="https://raw.githubusercontent.com/Harishrs2006/Harishrs2006/output/stats.svg" width="100%" alt="Contributions and streaks" />

## Experience

**Founder and engineer, [Sthiva](https://sthiva.com)** (2026 to present)

- Architected and built the storefront, supplier portal and operations console as a Next.js monorepo
- Built the Express and TypeScript API on MongoDB Atlas, with phone OTP and Google sign-in
- Own deployment and operations: Vercel, Render and Cloudflare, with CI on every pull request

## Sthiva

[**sthiva.com**](https://sthiva.com) is a construction materials marketplace connecting buyers, suppliers and delivery partners. I own all of it: architecture, implementation, deployment and operations.

| Part | What it is | Built with |
|:--|:--|:--|
| [Storefront](https://sthiva.com) | Where buyers browse materials and place orders | Next.js, TypeScript |
| [Supplier portal](https://seller.sthiva.com) | Where suppliers manage listings and orders | Next.js, TypeScript |
| Operations console | Internal tools for running the marketplace | Next.js, TypeScript |
| API | Orders, catalogue, accounts and payments logic | Node.js, Express, MongoDB, Zod |
| Mobile apps | Apps for buyers, suppliers and delivery partners | React Native (Expo) |
| Platform | Phone OTP and Google sign-in, CI on every pull request, production hosting | Vercel, Render, Cloudflare, GitHub Actions |

## Open source: bugs I hunt down

I read unfamiliar production code, find what is actually wrong and fix it at the root. These are real defects I found and fixed in widely used open source and CNCF infrastructure projects.

<table>
<tr>
<td width="50%" valign="top">

**🔐 Security**

A CLI printed OAuth2 access and refresh tokens into its logs. Another service leaked server file paths inside validation errors.

*Fix:* stopped logging credentials, and returned safe errors that tell the user what is wrong without exposing the server.

</td>
<td width="50%" valign="top">

**🧵 Concurrency**

Request-scoped values were read on a virtual thread after the request context was gone, so audit events could lose their data.

*Fix:* captured the values before handing work to the new thread.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**💥 Reliability**

An importer crashed on URLs without a file extension. A loop used `break` where it needed `continue` and silently dropped valid items. A missing null check broke a request.

*Fix:* handled the edge cases and covered them with tests.

</td>
<td width="50%" valign="top">

**⚡ Performance and tests**

A token refresh triggered UI change detection across the whole app each time. A test swallowed its own errors, so it passed when it should have failed.

*Fix:* moved the refresh out of the render cycle, and made the test fail loudly.

</td>
</tr>
</table>

## Activity

<img src="https://raw.githubusercontent.com/Harishrs2006/Harishrs2006/output/activity.svg" width="100%" alt="Weekly activity over the last year" />

<img src="https://raw.githubusercontent.com/Harishrs2006/Harishrs2006/output/languages.svg" width="100%" alt="Programming languages used" />

## Stack

**Languages:** TypeScript, Go, Java, Python, C++
**Frontend and mobile:** React, Next.js, React Native, Flutter
**Backend and data:** Node.js, FastAPI, MongoDB, PostgreSQL, Redis
**Infrastructure:** Docker, GitHub Actions, Vercel, Cloudflare

## Contact

<a href="mailto:harishrs21082006@gmail.com">harishrs21082006@gmail.com</a>
