# Owner content-verification checklist

Please confirm or correct each item **before the website is made public**. Tip: open any page with `?verify` at the end of the address (e.g. `about.html?verify`) — everything still awaiting confirmation is outlined in red.

## A. Contact and location

- [ ] Phone numbers are correct and answered: **024 480 9511**, **024 607 8507**, **059 895 3502**
- [ ] **024 480 9511** is active on **WhatsApp** (used for every WhatsApp button). If another number should be used, change `whatsappNumber` in `assets/js/config.js`.
- [ ] Email **kayibuehospital@gmail.com** is checked daily
- [ ] Address wording: *Kaneshie Zongo Stretch, opposite St. Andrews Anglican Church, Abossey Okai, Accra.* The flyer spells it "Abbossey Okai"; the site uses the common spelling "Abossey Okai". Which should we use?
- [ ] **Map pin:** the map and "Get directions" buttons currently point to St. Andrews Anglican Church (the landmark opposite). Please share the hospital's exact Google Maps link or Ghana Post GPS address so the pin lands on the hospital itself. Creating a **Google Business Profile** is strongly recommended.

## B. Opening hours and screening

- [ ] **Opening hours** were copied from the sign on the entrance: Mon–Fri 7:30 AM–5:00 PM, Saturday 7:30 AM–3:00 PM. Are these current? Sunday/public holidays?
- [ ] **Conflict to resolve:** the flyer advertises free screening on Saturdays **8:00 AM–4:00 PM**, but the door sign says Saturday closes at **3:00 PM**. Which is correct?
- [ ] Which checks are included in the free Saturday screening (e.g. blood pressure, blood sugar)? Is it still running every Saturday?

## C. About page

- [ ] **Vision**, **Values** — drafted for you; approve, edit or replace.
- [ ] **Mission** — based on your business description; approve.
- [ ] **Leadership:** the seal reads *Dr. Akos Keyibue Mantey, Doctor of Herbal Medicine*. Please confirm (1) the spelling "Keyibue" vs. "Kayibue", (2) that she is the person in the director photos, (3) the exact title she would like shown, and (4) any registration with the Traditional Medicine Practice Council you would like displayed (number and wording).
- [ ] Permission from every staff member who appears in the photos and video to be shown on the public website.
- [ ] Optional: founding year, facility licence/registration details, staff names and roles — **only if you want them published** (none have been invented).

## D. Services and treatments

- [ ] All six services are currently offered: consultation, outpatient, laboratory, diagnostic ultrasound, massage therapy, counselling.
- [ ] Which **laboratory tests** and **ultrasound scans** are available? Who performs the scans (qualification)?
- [ ] Counselling — what kind (health/lifestyle, psychological)? Who provides it?
- [ ] Treatment areas are described as areas for **consultation and holistic support**, not guaranteed cures, with "seek urgent care" advice for each. Please have a qualified clinician review this wording.
- [ ] Are any services covered by NHIS or private insurance? (Not mentioned on the site yet.)

## E. Herbal products  (`data/products.json`)

For **Golden Hypha, Golden Six, Re-Vive** and **Kayibue G&G Detox**, please supply:

- [ ] Official product photos (front of pack, plain background)
- [ ] Ghana **FDA registration number** for each product — shown as a green badge once added
- [ ] Ingredient list exactly as on the approved label
- [ ] Directions for use as approved
- [ ] Pack sizes (prices are **not** shown, by design — add only if you want them)
- [ ] Any FDA-**approved** claims/wording for promotion

**Not published on purpose:** the supplied notes describe Golden Hypha as for "immune support", Golden Six for "blood sugar and kidney wellness" and Re-Vive for "stamina and vitality", and the in-clinic banner lists G&G Detox benefits (detoxification, cleanser, energy, longevity). Ghana FDA requires products to be registered and advertisement wording to be approved before promotion. These claims are kept in `products.json` as unpublished notes and can be moved into `approvedClaims` once you have FDA approval for that wording. Claims about curing cancer, HIV/AIDS, hepatitis, fibroids, diabetes, kidney disease, stroke or infertility should not be published.

## F. Forms and privacy

- [ ] Create the **Formspree** form with kayibuehospital@gmail.com and paste the endpoint into `assets/js/config.js` (see README §4). Send a test enquiry.
- [ ] Decide who reads enquiries and how quickly they are answered (the site promises a phone call to confirm).
- [ ] Privacy notice: confirm how long enquiry emails are kept and who can access them; confirm whether the hospital is registered with Ghana's **Data Protection Commission**.

## G. Health blog

- [ ] A qualified clinician has read and approved the three articles (herbal medicine safety, health screening, TB).

## H. Domain and launch

- [ ] Choose and register the domain; follow `docs/CUSTOM-DOMAIN.md`.
- [ ] Run `tools/set-domain.sh` with the real domain.
- [ ] Add the website address to Facebook, Instagram, TikTok and X.
- [ ] Final review of every page on a phone and a computer.

---
**Supplied but not used:** the stock photographs inside the flyer (doctor, glucose meter, pregnant woman) were not extracted as separate images, because their licence is unknown. The flyer itself appears on the About page as your own promotional material.
