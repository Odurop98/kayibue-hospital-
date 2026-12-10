# Connecting a custom domain to GitHub Pages

The real domain has **not** been chosen yet. Until it is, the site uses the placeholder `https://YOUR-DOMAIN.example` in its canonical URLs, social-sharing tags, structured data, `sitemap.xml` and `robots.txt`. The site still works without a custom domain — only search engines and link previews are affected.

The steps below use `www.kayibuehospital.com` purely as an **example**. Use the domain you actually register (for example a `.com` or `.com.gh` domain).

## Step 1 — Set the domain in the code

From the project folder:

```bash
bash tools/set-domain.sh https://www.kayibuehospital.com
git commit -am "Set production domain"
git push
```

(On Windows, run it in Git Bash, or use your editor's find-and-replace to swap `https://YOUR-DOMAIN.example` for the real address in all files.)

## Step 2 — (Recommended) Verify the domain with GitHub

This stops anyone else from pointing your domain at their own GitHub site.

1. GitHub → your profile picture → **Settings → Pages → Add a domain**.
2. Enter the domain (without `www`) and add the `TXT` record GitHub shows you at your registrar.
3. Click **Verify** once the record is live.

## Step 3 — Add DNS records at your registrar

Log in to wherever the domain was bought and open its **DNS settings**.

**Apex domain** (`kayibuehospital.com`) — add four `A` records:

| Type | Host / Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Optional IPv6 (`AAAA`, host `@`): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

**www subdomain** — add one `CNAME` record:

| Type | Host / Name | Value |
|---|---|---|
| CNAME | `www` | `<your-github-account>.github.io` |

Remove any old `A`, `AAAA` or `CNAME` records on `@` or `www` that point somewhere else (for example a registrar "parking" page). Don't touch `MX` records if the domain is used for email.

Check the current values against GitHub's own documentation, which is the authoritative list: <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>

## Step 4 — Tell GitHub Pages about the domain

1. Repository → **Settings → Pages → Custom domain**.
2. Enter `www.kayibuehospital.com` and click **Save**. GitHub runs a DNS check.
3. Because this project deploys with **GitHub Actions**, the domain is stored in the repository settings and **no `CNAME` file is needed**.
   *If* you instead use "Deploy from a branch", rename `CNAME.example` to `CNAME` and put the bare domain inside it (one line, e.g. `www.kayibuehospital.com`).

DNS changes can take from a few minutes up to 24–48 hours to spread.

## Step 5 — Turn on HTTPS

Once the DNS check passes, GitHub issues a free certificate (this can take up to an hour). Then tick **Enforce HTTPS** in **Settings → Pages**. Visit `http://` and `https://`, with and without `www`, and confirm all four end up on the secure site.

## Step 6 — After launch

- Submit `https://www.kayibuehospital.com/sitemap.xml` in Google Search Console.
- Update the Facebook, Instagram, TikTok and X profiles with the new website address.
- Share a page on WhatsApp to check that the preview image and title appear.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Domain's DNS record could not be retrieved" | Wait for DNS to spread, then click **Remove** and re-enter the domain. |
| "Enforce HTTPS" is greyed out | The certificate isn't ready yet; wait up to an hour after the DNS check passes. |
| Site shows 404 after adding the domain | Make sure the latest Actions run succeeded and the custom domain field still shows your domain. |
| Old site or parking page still shows | Old DNS records remain at the registrar, or your device has cached them; try mobile data or wait. |
