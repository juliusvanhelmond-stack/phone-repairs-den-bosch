# Image credits

The atmosphere photos on the homepage are the shop's own photos of Martijn at work (professional shoot,
2020), sent by Phone Repairs on 2026-10-12 (iCloud Mail Drop "wetransfer-35217c.zip", 18 photos) and asked for on
the homepage on 2026-10-14 ("ik herkenbaar op main page"). They are stored resized (max 2000 px) in
`src/assets/photos/` and served through `next/image`. The originals stay with the client; the other photos of
the set can be added the same way.

| File | Original | Used in | Description |
| --- | --- | --- | --- |
| `martijn-workplace.webp`, `hero-workplace.webp` (1200 px, homepage on desktop) | RVM 810_6381 (3) | Homepage hero, /over-ons | Martijn at his workbench, looking into the camera |
| `martijn-portrait.jpg` | RVM 810_6382 (4) | About section (home) | Portrait of Martijn |
| `martijn-banner.jpg`, `martijn-home.jpg` | New photo from Martijn (2026-12-20) | Header of /over-ons; `martijn-home.jpg`: About section (home), header of /contact (Martijn, 2026-12-31) | Martijn in front of the shop banner |
| `martijn-microscope.jpg` | RVM 810_6528 (14) | "Zo werkt het" photo band; "Waarom Phone Repairs" on /over-ons | Martijn soldering under the microscope |
| `yuki.jpg` | RVM 810_6553 (18) | /over-ons, "Persoonlijke service" | The office dog |
| `werkplaats-laser.jpg` | RVM 810_6505 (13) | /over-ons, "Professioneel gereedschap" | Laser machine in the workshop |
| `martijn-soldering.jpg` | RVM 810_6551 (17) | /over-ons, "Meekijken mag"; "Waarom Phone Repairs" on the other pages | Martijn soldering under the microscope, seen from the side |
| `martijn-diagnostics.jpg` | RVM 810_6417 (7) | Final call-to-action background | Hands testing a phone on a diagnostic board |

The Adobe Stock photos used before (735790954, 257975054, 300745045, 299326526) were removed on 2026-10-16.

## Device photos (`src/assets/devices/`)

One representative photo per device type, shown on a white background on device cards, device pages and in the
device finder. All are unbranded mockups licensed through Adobe Stock (standard licence, free tier) on 2026-10-12.
They illustrate the type of device, not the exact model, so the alt text says "voorbeeldafbeelding" and device
pages carried the caption "Afbeelding ter illustratie" until the client asked to remove it (2026-10-16). Backgrounds were whitened and cropped locally
(no generative edits). Foldables (Galaxy Z) still use the SVG render: no suitable photo on white was found.

| File | Used for | Adobe Stock ID |
| --- | --- | --- |
| iphone-pro.jpg | iPhone Pro models with Dynamic Island | 1795403790 |
| iphone.jpg | Other iPhones with Dynamic Island | 1726358550 |
| iphone-notch.jpg | iPhones with a notch | 1030134880 |
| iphone-home.jpg | iPhones with a home button | 68461588 |
| android.jpg | Samsung and other Android phones | 239489349 |
| ipad.jpg | iPads without a home button | 1274665187 |
| ipad-home.jpg | iPads with a home button | 117830271 |
| galaxy-tab.jpg | Samsung Galaxy Tab | 177650219 |
| macbook.jpg | MacBook Air and MacBook Pro | 287523136 |
| category-phone.jpg | The "Telefoons" tile in the device finder | Supplied by the client (2026-11-03), made by them with ChatGPT; not Adobe Stock |

## Site icons

`src/app/icon.png`, `apple-icon.png` and `favicon.ico` are the current site's own favicon (wrench and screwdriver,
`/wp-content/uploads/2021/10/cropped-PR_favicon_RGB_MV2021040*.png` on www.phonerepairs.nl), downloaded unchanged
at the client's request (e-mail 2026-10-19: "Logo in browser zoals op oude site").

## Photos per device model

`public/images/toestellen/<url-naam>/photo.(jpg|webp)`: the shop's own model images from its current
site (the image on each old model page; on pages with several models only an image whose file name
names the model), re-used at the client's request (2026-10-22, permission to reuse all site content
2026-10-12), resized to at most 640 px. The shop adds or replaces them per device in the CMS
("Foto van dit model"). Devices without a photo show the licensed example photo of their type.
Some of these images were taken from manufacturers' or press material by the shop itself; the shop is
responsible for them, as on its current site.

## Official product photos (Open Icecat)

`public/images/toestellen/<url-naam>/icecat.jpg`: the manufacturer's product photo of that model from
Open Icecat (free tier), for Samsung, OPPO, Motorola, Honor, Asus and Nintendo (client order, 2026-10-26;
selection checked by JUNE Studio, 2026-11-03). Per photo the Icecat product id, product title, image URL
and retrieval date are in `src/data/icecat-photos.json`; `npm run icecat:download` fetches them.
Licence (Open Icecat Open Content License, https://iceclog.com/open-content-license-opl/):
- Only scaled (longest side max 1200 px, JPEG), never cropped, retouched or otherwise edited; shown with
  `object-contain` on white.
- Copyright notice "Database Right data-sheet [year] Icecat. All rights reserved.", the "as is"
  disclaimer and a link to the licence in the footer; "Productfoto: Icecat" under the photo on the
  model page.
- Each photo replaces the CMS photo that was there when it was picked (path and SHA-256 recorded). When the
  shop uploads another photo for the model in the CMS, the shop's photo is shown instead and the credit
  disappears.
Apple, Google, Xiaomi/Poco/Redmi, Huawei, OnePlus, Sony, Nokia, Realme and Vivo are not in the free tier;
those models, and 36 models of the brands above that Icecat lacks, keep their current photo.

## Supplied by the shop (e-mail 2 December 2026)
- `src/assets/payment/pin.png` ("Contactloos betalen") and `src/assets/payment/contant.png` (cash): payment
  logos sent by Martijn, only scaled. Shown in "Goed om te weten" and in the footer.
- `public/wp-content/uploads/2026/12/iphone-scherm-vergelijking-soft-oled.webp`: Martijn's comparison table
  (Premium Soft OLED / pulled origineel / Apple service pack), only converted to WebP; on /iphone-premium-oled-scherm
  as the block image (editable in the CMS).
- `src/assets/page-icons/reparatie-opsturen.png`: illustration sent by Martijn (send-in box), only scaled; next to
  the title of /veelgestelde-vragen/reparatie-opsturen.
- `src/assets/page-icons/blog-overzicht.png`: illustration sent by Martijn (book with phone); the checkerboard
  painted into the background of the file was made transparent (illustration itself unchanged), then scaled.
  Next to the title of the blog overview /blog-post (placement corrected by Martijn, e-mail 2026-12-03).
- `src/assets/page-icons/blog-hydrogel.png`: hydrogel illustration sent by Martijn (e-mail 2026-12-03); the dark
  screenshot corners around its white tile were made transparent, then scaled. Next to the title of
  /blog-post/flexible-hydrogel-screen-protectors.
- `src/assets/page-icons/zakelijke-reparatie.png` and `src/assets/page-icons/accessoires.png`: illustrations sent by Martijn
  (e-mail 2026-12-06), trimmed and scaled; next to the titles of /veelgestelde-vragen/zakelijke-reparatie and /accessoires.
- `src/assets/photos/hero-repair-small.webp`: RVM 810_6360 (2), Martijn repairing an iPhone, cropped with the St. Pauli logo in view and
  scaled to 720 px; beside the H1 of the mobile homepage hero (client request 2026-12-23).


- OnePlus-modelfoto's (2026-12-19): 27 nieuwe OnePlus-modellen (`public/images/toestellen/oneplus-*/photo.jpg`) komen van GSMArena (fdn2.gsmarena.com/vv/bigpic), opgehaald op verzoek van Martijn, die aangaf toestemming te hebben.

- Samsung Galaxy Tab A-modelfoto's (2026-12-19): 8 nieuwe Tab A-modellen (`public/images/toestellen/galaxy-tab-a*/photo.jpg`) komen van GSMArena (fdn2.gsmarena.com/vv/bigpic), opgehaald op verzoek van Martijn, die aangaf toestemming te hebben.

- Lenovo- en Microsoft Surface-toevoegingen (2026-12-19): 10 Lenovo-tabletfoto's (`public/images/toestellen/{idea-tab*,yoga-tab*,tab-m11,tab-m10-gen-3,tab-p11*}/photo.jpg`) komen van GSMArena (fdn2.gsmarena.com/vv/bigpic), opgehaald op verzoek van Martijn, die aangaf toestemming te hebben; modellen zonder foto tonen de neutrale tabletfoto. Lenovo-logo: Simple Icons (CC0) naar `public/brand/lenovo-logo.png`; Microsoft-merk: vier vierkantjes, zelf getekend. Logo's zijn merken van hun eigenaars en identificeren alleen de gerepareerde merken.
- Lenovo-aanvulling (2026-12-19): foto's van M10 HD (Gen 2), M10 Plus (3rd Gen), P11 Plus en P12 Pro komen van de modelpagina's van gefixt.nl, opgehaald op verzoek van Martijn.
- Microsoft Surface-modelfoto's (2026-12-19): 10 modellen (`public/images/toestellen/surface-*/photo.jpg`) komen van de modelpagina's van gefixt.nl, opgehaald op verzoek van Martijn.
- Xiaomi Redmi Note-modelfoto's (2026-12-24): 16 modellen (`public/images/toestellen/redmi-note-*/photo.jpg`) komen van de modelpagina's van gefixt.nl; Martijn gaf aan toestemming voor deze foto's te hebben.
