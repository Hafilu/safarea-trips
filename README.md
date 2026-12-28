# Safaréa Trips

Open index.html directly in a browser to preview the hero, Our Story, Safaréa in Numbers, the flag carousel, Explore our destinations, Travel styles, How your journey begins, Our services, Featured packages, Safaréa stories, FAQ and footer. The site uses local images, fonts, CSS and JavaScript. Guest Memories links directly to Safaréa stories.

## Editing

The hero background tiles in index.html use desktop coordinates relative to a 1440 × 900 layout. Lowercase custom properties define the desktop rectangles. Uppercase properties define the mobile rectangles. Each image also has a focal point.

Edit src.css for styles. Run `npm install` and `npm run build` to regenerate style.css with Tailwind CSS. The compiled file is included, so viewing the page needs no installation.

## Navigation

Our Story, Six Countries, Travel styles, How your journey begins, Our services, Featured packages and Safaréa stories link to sections on the page. Destination cards, travel style links and package enquiries preselect the relevant options in the trip enquiry form. Menu and hero actions use data-open attributes. The form sends enquiries to safarea.trips@gmail.com through FormSubmit. The WhatsApp links still open direct chats.

How your journey begins sits between Travel styles and Our services. The menu links to it as How it works. The artwork is inline SVG. The five steps follow a horizontal route that turns vertical below 768px. The plane follows the scroll position and stays still with reduced motion.

Our services groups eight services into four stacked panels. Each pair has two photos and two cream text tiles. Small screens use a single column. Short screens and reduced motion use normal scrolling. Each service button opens the shared enquiry form and names the service in the email.

Featured packages compares Kazakhstan Classic and Kazakhstan Signature. The cards in index.html supply the duration and public starting price to the itinerary drawer. The itinerary text and daily images are in packages.js. The inclusion and exclusion lists are in index.html. Switching to another destination clears the Kazakhstan package selection.

Safaréa stories combines five guest photos and three Facebook reels. Covers load locally. Opening a video creates a Facebook player with a direct link below it, and closing the dialog removes the player. The first quote comes from the caption on Fathima’s reel. Other cards have descriptive captions.

## Scrolling and pointer

Lenis 1.3.32 and its MIT license are bundled in assets/lenis. On devices with a fine pointer, smooth-scroll.js eases wheel input using lerp 0.09 and wheelMultiplier 0.9. destinations.js limits the landing gesture to the start of the horizontal gallery. Touch, keyboard and dialog scrolling use the browser’s default behavior. Reduced motion disables Lenis.

The paper plane in assets/plane-cursor.svg uses the tip at (2, 2) as its hotspot. Links, form fields and draggable galleries keep their interaction cursors.

## Email enquiries

The form posts to FormSubmit from the hosted site. The recipient is set in the form action in index.html. Use the public website URL for activation, since local file previews do not provide a website origin. The first submission triggers a confirmation email to the recipient. Activate the form from that inbox and verify a second test enquiry arrives before directing visitors to it. The success screen indicates provider acceptance, not inbox delivery.

## Static hosting

Use safarea-site as the project root. The runtime files are index.html, style.css, all top-level JavaScript files and the assets directory. Keep the original media collection outside the published directory.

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
