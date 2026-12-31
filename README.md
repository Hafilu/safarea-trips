# Safaréa Trips

Open index.html directly in a browser to preview the hero, Our Story, Safaréa in Numbers, the flag carousel, Explore our destinations, Travel styles, How your journey begins, Our services, Featured packages, Safaréa stories, FAQ and footer. The site uses local images, fonts, CSS and JavaScript. Guest Memories links directly to Safaréa stories.

## Editing

The hero background tiles in index.html use desktop coordinates relative to a 1440 × 900 layout. Lowercase custom properties define the desktop rectangles. Uppercase properties define the mobile rectangles. Each image also has a focal point.

Edit src.css for styles. Run `npm install` and `npm run build` to regenerate style.css with Tailwind CSS. The compiled file is included, so viewing the page needs no installation.

## Navigation

Our Story, Six Countries, Travel styles, How your journey begins, Our services, Featured packages and Safaréa stories link to sections on the page. Destination cards, travel style links and package enquiries preselect the relevant options in the trip enquiry form. Menu and hero actions use data-open attributes. The form sends enquiries to safarea.trips@gmail.com through Web3Forms. The WhatsApp links still open direct chats.

How your journey begins sits between Travel styles and Our services. The menu links to it as How it works. The artwork is inline SVG. The five steps follow a horizontal route that turns vertical below 768px. The plane follows the scroll position and stays still with reduced motion.

Our services groups eight services into four stacked panels. Each pair has two photos and two cream text tiles. Small screens use a single column. Short screens and reduced motion use normal scrolling. Each service button opens the shared enquiry form and names the service in the email.

Featured packages compares Kazakhstan Classic and Kazakhstan Signature. The cards in index.html supply the duration and public starting price to the itinerary drawer. The itinerary text and daily images are in packages.js. The inclusion and exclusion lists are in index.html. Switching to another destination clears the Kazakhstan package selection.

Safaréa stories combines six guest photos and three Facebook reels. Covers load locally. Opening a video creates a Facebook player with a direct link below it, and closing the dialog removes the player. The first quote comes from the caption on Fathima’s reel. Other cards have descriptive captions.

## Scrolling and pointer

Below the hero, scrolling up brings back a compact header with Menu, the home link and Plan a trip. Scrolling down hides it. The original header stays in the hero.

Lenis 1.3.32 and its MIT license are bundled in assets/lenis. On devices with a fine pointer, smooth-scroll.js eases wheel input using lerp 0.09 and wheelMultiplier 0.9. destinations.js limits the landing gesture to the start of the horizontal gallery. Touch, keyboard and dialog scrolling use the browser’s default behavior. Reduced motion disables Lenis.

The paper plane in assets/plane-cursor.svg uses the tip at (2, 2) as its hotspot. Links, form fields and draggable galleries keep their interaction cursors.

## Email enquiries

Use a Web3Forms public access key for safarea.trips@gmail.com in the hidden `access_key` input in index.html. The key determines the recipient. Leave it blank to use the email draft button only. Never put a password or private token in the site.

With a key, the browser posts the enquiry once to Web3Forms. Only a successful API response clears the form. If confirmation fails or times out, the visitor can open a prefilled email draft. The site never sends a second copy automatically.

## Static hosting

Use safarea-site as the project root. Publish index.html, favicon.ico, robots.txt, sitemap.xml, style.css, all top-level JavaScript files and the assets directory. Keep the original media collection outside the published directory.

The primary address is https://www.safareatrips.com/. The sitemap lists only the homepage because the sections are anchors on that page. If the primary domain changes, update the canonical URL and structured data in index.html, robots.txt and sitemap.xml together.

The flag and package carousels use Swiper 14.5.0. The flags use flag-icons 7.10.0. Both libraries and their MIT licenses are bundled locally in assets/flags.

## Photography

The guest photos and footage come from the Safaréa collection. The landscape files below were embedded in the earlier hero study.

- canyon.webp — [Irina Shishkina](https://unsplash.com/photos/oCraqR8vXlc)
- peaks.webp — [Bekarys Khozhanazar](https://unsplash.com/photos/d3kEmOXi1X8)
- samarkand.webp — [Nicky Onthemove](https://unsplash.com/photos/YSuFDxH6WtU)
- lake.webp — [Evgeny Matveev](https://unsplash.com/photos/HGjJgqTjy44)
- horses.webp — [Spenser Sembrat](https://unsplash.com/photos/3oaJoQGr1AE)
- valley.webp — [Elene Chekurishvili](https://unsplash.com/photos/2gghQbZZYTs)
- alpine-lake.webp — [Etienne Dayer](https://unsplash.com/photos/sVUKZbc09-U)

The Kazakhstan card uses the supplied autumn view of Lake Kaindy. The next two destination cards use larger versions of the riders and Samarkand photos above. ImageGen created the other three landscapes using these references.

- destinations/svaneti.webp — Safaréa's Georgia travel poster
- services/baku.webp — [Zulfugar Karimov](https://unsplash.com/photos/Sl9m93lxb3Q), shared by the Azerbaijan card and the third services panel
- destinations/khor-virap.webp — [Uliana Semenova](https://unsplash.com/photos/UJguXKUJxVs)

Our services also uses the ImageGen adaptation of the Charyn Canyon photograph credited above, plus generated views of a mountain road, an airplane wing and the Almaty skyline. The homepage collage keeps its original images.

Featured packages reuses the Almaty skyline for Classic. Signature uses the supplied cabin photograph in saty-cabin.webp. Its warm colour treatment is applied in CSS.

Travel styles uses four Safaréa originals and one illustrative conference photo.

- styles/family.webp — Safaréa’s supplied family portrait at the A-frame cabin
- styles/honeymoon.webp — IMG_8798.HEIC
- styles/group.webp — IMG_2769.JPG
- styles/solo.webp — IMG_2764.JPG
- styles/corporate.webp — Panel discussion in Davos by [Evangeline Shaw on Unsplash](https://unsplash.com/photos/people-in-conference-nwLTVwb7DbU)

The font licenses for Cormorant Garamond and Jost are in assets/fonts/OFL.txt.

## Google Analytics 4

The public measurement ID is on the analytics.js script in index.html. GA4 loads automatically on the two production HTTPS hostnames without a popup. It uses the standard GA4 cookie setting with a 90-day lifetime and no renewal. Google tag regional defaults deny analytics storage in the EEA, UK and Switzerland, where cookieless signals may be omitted from reports. Advertising storage, Google signals and ad personalization are disabled everywhere.

Do Not Track, Global Privacy Control and previous opt-outs block the tag. The Privacy Policy links let visitors opt out in this browser or restore regional defaults. Opting out clears the site's GA cookies. The site strips the query and fragment from the page URL and sends only the referring origin.

After deploying, open www.safareatrips.com in a browser without tracking blockers and check **Reports → Realtime** in the Safarea Trips property. Local and preview builds do not send traffic.

Keep Enhanced measurement off in the web stream to avoid automatic click, scroll and form events. The site sends no custom interaction events. Clear the measurement ID and redeploy to disable the integration.
