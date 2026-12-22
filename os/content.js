// Everything the desktop says about Andrii and his work. Texts follow the case studies on the classic site.
window.OS_CONTENT = (function () {
  'use strict';
  var W = 'assets/work/';

  var me = {
    name: 'Andrii Shnayder',
    role: 'Product designer',
    place: 'Tallinn, Estonia',
    open: 'Open to product design roles',
    email: 'andruve09s@gmail.com',
    linkedin: 'https://www.linkedin.com/in/andrii-shnayder-a15bb8440/',
    cv: 'Andrii-Shnayder-CV.pdf',
    face: 'media/me/face.webp', photo: 'media/me/andrii.webp',
    hello: 'I design desktop apps and online stores, then build them to find out whether they work.',
    intro: 'Start with the three open windows. Lobby and Saar run for real, right on this page.',
    motto: 'I draw it, build it and use it. Then I fix what gets in the way.',
    story: [
      'I was drawing websites at fourteen, and I taught myself front-end so I could see them run. I still work that way: a sketch in Figma, a working version in code, then real people using it.',
      'Lobby came out of our own game nights. My friends play from Ukraine, the Baltics and Finland, and we wanted to hear the same music without shouting over it. I decide on the flows, the interface and the scope. Claude helps me write the code.'
    ],
    strengths: [
      { icon: 'i-monitor', t: 'Turning an idea into a working app', p: 'Lobby, Saar and Solby began as sketches. Each one now runs on Windows, so I judge it by using it.', ids: ['lobby', 'saar', 'solby'] },
      { icon: 'i-pick', t: 'Making a hard choice simple', p: 'Ninety-six similar jars became a routine in three steps. A wall of PC specifications became four questions.', ids: ['organic', 'pc', 'bolt'] },
      { icon: 'i-undo', t: 'Taking back what I added', p: 'Saar went from twelve tabs to five. Bolt lost its dark map after the first version. Solby got a normal address bar again.', ids: ['saar', 'bolt', 'solby'] }
    ],
    tools: [['i-type', 'Figma', 'flows, UI, prototypes'], ['i-monitor', 'HTML, CSS, JavaScript', 'working prototypes'], ['i-tag', 'Shopify', 'store themes'], ['i-chip', 'Claude', 'help with code']],
    langs: [['Estonian', 'fluent'], ['English', 'B2'], ['Ukrainian', 'native'], ['Russian', 'fluent']]
  };

  // '@' in a path is the sky of the moment: dawn, day, dusk or night. The number (or list) after a section's text says which pictures go under it.
  var projects = [
    {
      id: 'lobby', name: 'Lobby', kind: 'Voice app for friends who game', color: '#2f7d4f', tab: '#7fc79a', thumb: 'media/shots/lobby-@.webp', app: 'lobby',
      q: 'How can we hear the same song and still talk?',
      status: 'Independent product · Windows and web · In testing', role: 'Product concept, interaction design, UI and testing with friends', dev: 'Built with AI-assisted coding using Claude',
      lead: 'My friends play together from Ukraine, the Baltics and Finland. We shared a voice call, but everyone had their own music playing. I designed one room where a small group hears the same track and can still hear each other.',
      sections: [
        ['Two different reasons to turn the music down', 'Ordinary conversation needs quieter music. A tense moment in a game needs silence. I gave those situations separate controls, so nobody has to keep reaching for a volume slider.', 1],
        ['A link should ask before joining', 'A review of the early invite flow exposed a problem: opening an outside link could put a guest in a room with their microphone live. I added a confirmation step, even though it costs one more click.'],
        ['What changed during development', 'The first layout felt too close to Discord. I kept familiar navigation on the left and gave the call its own identity with a pixel forest that follows local time. I prioritised replies and mobile access over bots and threads.', [2, 3, 4]],
        ['What I can verify', 'A working group call and a first test group of friends. Open question: first-time guests. My next test would ask someone outside the group to join and explain exactly when others can hear them.']
      ],
      actions: [['app', 'Open Lobby', 'f-lobby', 'lobby'], ['case', 'Read the case study', 'i-book', 'lobby.html'], ['site', 'lobby-voice.online', 'i-ext', 'https://lobby-voice.online/']],
media: [['video', 'media/film/lobby-@.mp4', 'media/shots/lobby-@.webp', 'A call: someone talks, Den asks for silence, fifteen seconds later everyone celebrates'],
        ['img', 'media/shots/lobby-music.webp', '', 'The queue everyone shares. One switch lowers the music when someone talks'],
        ['img', 'media/shots/lobby-then-1.webp', '', '7 November. Voice and music work, but the room is a list'],
        ['img', 'media/shots/lobby-then-2.webp', '', '9 November. Friendlier, and still close to Discord'],
        ['img', 'media/shots/lobby-day.webp', '', 'Now. A clearing in the forest, lit by the local sun'],
        ['img', 'media/shots/lobby-night.webp', '', 'The same call at night'], ['img', 'assets/en-phone-2.webp', '', 'On a phone', 'tall'], ['img', 'assets/en-phone-6.webp', '', 'A clutch on a phone', 'tall']]
    },
    {
      id: 'saar', name: 'Saar', kind: 'An island for my Windows PC', color: '#16161a', tab: '#ffb340', thumb: 'media/shots/saar-film-@.webp', small: 'media/film/saar-@-small.mp4', app: 'saar',
      q: 'Can the top of the screen be useful without getting in the way?', qs: 'Useful without getting in the way?',
      status: 'Personal tool · Windows · v0.31 · I use it every day', role: 'Concept, interaction design, UI and daily testing on my own PC', dev: 'Built with AI-assisted coding using Claude',
      lead: 'I liked the idea of the phone’s dynamic island, but on a PC it doesn’t exist. Saar is a small capsule at the top of my screen. It shows what is happening now: music, a timer, a call, a download. When I need more, it opens into a big, calm card.',
      sections: [
        ['Peek, don’t launch', 'A click on the capsule only opens the card. Apps start from a separate Player button, so a careless click never steals focus from the game or the file I’m working on.'],
        ['Small until it matters', 'The closed capsule shows only what is happening now. Urgent things — a finished timer, a hot graphics card — float up by themselves. Everything else waits inside.'],
        ['Twelve tabs became five', 'Every feature had its own tab. By version 0.29 there were twelve, the menu felt overloaded and the value was hard to see. I regrouped them by what I’m doing — Home, Screen, Pocket, Notes, System. No page was lost.', 1],
        ['Buttons for what I just copied', 'Copy a text, a price, a colour or a link and a drop separates from the capsule with two or three buttons for exactly that. If I ignore it, it’s gone in five seconds. On a computer, copy any text here to try it.', 2],
        ['A game moved the bar', 'In a full-screen game Saar turns into a thin line with FPS and load. In the centre it covered the menu of Counter-Strike 2, so now it sits top right, where most games leave space — and each game can keep its own place.'],
        ['What I’d test next', 'I use Saar every day and fix what annoys me. Next I’d give it to three friends who game and watch which tabs they never open.']
      ],
      actions: [['island', 'Try it at the top of this screen', 'i-arrow', 'saar']],
media: [['video', 'media/film/saar-@.mp4', 'media/shots/saar-film-@.webp', 'Thirteen seconds with Saar: music, a copied text, a timer, the day so far'],
        ['img', 'media/shots/saar-tabs.webp', '', 'Before and after: twelve tabs, then five'], ['img', 'media/shots/saar-drop.webp', '', 'What I copied decides the buttons'],
        ['img', 'media/shots/saar-home.webp', '', 'Home: search, weather, PC load'], ['img', 'media/shots/saar-scenes.webp', '', 'Scenes: what Saar does by itself'], ['img', 'media/shots/saar-today.webp', '', 'The day in numbers, counted only on the PC'], ['img', 'media/shots/saar-music.webp', '', 'Music with lyrics in time']]
    },
    {
      id: 'solby', name: 'Solby', kind: 'A calm browser that follows the sun', color: '#e2574c', tab: '#ffc46b', thumb: 'media/shots/solby-@.webp', app: 'solby',
      q: 'What if the browser frame showed the sky outside?',
      status: 'Personal product · Windows · v0.2 in testing', role: 'Concept in four rounds (Koit v1–v4), interaction design, UI and the Windows build', dev: 'Built with AI-assisted coding using Claude',
      lead: 'Solby is Lobby’s younger brother. Its frame is the sky of your city: dawn, day, dusk and night follow the real sun. The pages stay white and quiet; the browser lives around them.',
      sections: [
        ['Everything Solby says hangs from the sky', 'Menus, warnings and site questions drop down on a stem from the frame. A page can only draw on the white sheet, so a fake browser window inside a page is easy to spot.', 1],
        ['Tabs that rest', 'A tab you haven’t opened for two and a half hours slowly loses colour. At 04:00 it rests in Yesterday, one click away. Pinned tabs, Lobby first, never fade.', 2],
        ['Built around my friends’ habits', 'Guard catches lookalike addresses before a page loads — steamcommunlty instead of steamcommunity — and shows which letter differs. Volume goes to 300 % for weak laptop speakers. Match mode puts tabs to sleep while a game runs, but never Lobby.', 3],
        ['What I took back', 'My first concept had an address button without typing and tabs that jumped around. It felt unfamiliar, so I returned to a Chrome-like layout and kept the new ideas in the sky and the fading tabs.']
      ],
      actions: [['app', 'Open Solby', 'f-solby', 'solby'], ['guard', 'See Guard catch a fake address', 'i-shield', 'https://steamcommunlty.com/tradeoffer/new/']],
media: [['img', 'media/shots/solby-@.webp', '', 'A new tab under the sky outside right now'],
        ['img', 'media/shots/solby-menu.webp', '', 'The sky menu hangs from the frame. A page can’t draw there'], ['img', 'media/shots/solby-rested.webp', '', 'Yesterday: faded tabs rest here, one click away'],
        ['img', 'media/shots/solby-guard.webp', '', 'Guard stops a lookalike and marks the letter that differs'],
        ['img', 'media/shots/solby-dawn.webp', '', 'Dawn'], ['img', 'media/shots/solby-day.webp', '', 'Day'], ['img', 'media/shots/solby-dusk.webp', '', 'Dusk'], ['img', 'media/shots/solby-night.webp', '', 'Night']]
    },
    {
      id: 'bolt', name: 'Bolt', kind: 'Independent UX audit', color: '#2a9a62', tab: '#c8f0d8', thumb: W + 'bolt/v3-home.webp',
      q: 'What will my airport ride cost?',
      status: 'Independent concept · No affiliation with Bolt', role: 'Eight-page UX audit, interaction design and prototype review',
      lead: 'I reviewed eight English product pages on desktop and mobile. The rider buttons I followed opened a generic download prompt: a visitor still had to install the app to learn what their own trip might cost.',
      facts: [['8', 'pages reviewed', 'i-file'], ['6', 'different primary button labels', 'i-tag'], ['0', 'pages with a route-specific estimate', 'i-pin']],
      sections: [
        ['I took the first design too far', 'My first version opened on a dark map. It helped compare transport options, but it felt like a different product from the public website. In version three I restored the familiar header and photography and moved the map further down.', [2, 1]],
        ['A range before the QR code', 'Enter a pickup and destination, compare ride types and then decide whether to download. A labelled range leaves room for prices to change.'],
        ['What I would test', 'I’d ask first-time visitors to plan an airport trip and explain the quoted range. Does anyone take an estimate for a guaranteed fare?']
      ],
      actions: [['site', 'Try the prototype', 'i-play', 'https://lgf5411.github.io/bolt-web-concept/prototype/'], ['case', 'Read the case study', 'i-book', 'bolt.html']],
      media: [['video', W + 'bolt/price.mp4', W + 'bolt/v3-home.webp', 'A route, the ride types and a price range, before any download'], ['img', W + 'bolt/v3-home.webp', '', 'Version 3. The brand first'], ['img', W + 'bolt/v1-home.webp', '', 'Version 1. The map first'], ['img', W + 'bolt/x-rides.webp', '', 'The rides page opens with two actions: get the app or see a price']]
    },
    {
      id: 'pc', name: 'Mänguarvutid.ee', short: 'Mänguarvutid', kind: 'Gaming PC store · Shopify', color: '#30365a', tab: '#9fb3ff', thumb: W + 'manguarvutid/picker.jpg',
      q: 'Which PC will run my game?',
      status: 'Independent Shopify concept · Modelled frame rates', role: 'Picker logic, first-screen sketch, store structure and test plan',
      lead: 'A first-time buyer can name their games and monitor resolution more easily than a graphics card. I replaced the specification comparison with four choices: device, game type, resolution and target FPS.',
      sections: [
        ['Show what a higher budget buys', 'I plotted each PC by price and frame rate. A line marks the player’s target; the leftmost point above it is the least expensive suitable option.', 1],
        ['Where the chart stops working', 'Accessories don’t share a frame-rate axis, so I kept a filtered list for those. Experienced buyers can still configure a build and see compatibility constraints.', 2],
        ['How I’d test it', 'The working theme uses sample data and no buyer testing has taken place. I’d first ask five people to choose a PC for their game within a budget and explain why it qualifies.']
      ],
      actions: [['case', 'Read the case study', 'i-book', 'pc.html']],
      media: [['video', W + 'manguarvutid/picker.mp4', W + 'manguarvutid/picker.jpg', 'Four choices and one answer, in the working Shopify theme'], ['img', W + 'manguarvutid/sky.webp', '', 'Every PC by price and frame rate. The line is the player’s target'], ['img', W + 'manguarvutid/conf.webp', '', 'The configurator, for people who know their parts'], ['img', W + 'manguarvutid/filters.webp', '', 'Filters in the list'], ['img', W + 'manguarvutid/pdp.webp', '', 'Product page']]
    },
    {
      id: 'organic', name: 'Organic Shop', kind: 'E-commerce · Shopify', color: '#e8a487', tab: '#ffe1d3', thumb: W + 'cosmetics/sc-home.webp',
      q: 'How do you choose between 96 similar jars?',
      status: 'Independent redesign concept', role: 'Catalogue structure, UI and a working Shopify theme',
      lead: 'The catalogue asks shoppers to compare products that look alike. I made the first choice about the step in their routine and the second about the scent.',
      sections: [
        ['A menu for a body care routine', 'I grouped products by what you do with them. Wash, scrub and melt became a sequence shoppers could follow. A single action adds the full routine to the cart.', 1],
        ['What I would test', 'I built a working Shopify theme. Next: watch shoppers find a scrub in their preferred scent and check whether they understand what goes into the cart.']
      ],
      actions: [['site', 'Explore the prototype', 'i-play', 'https://lgf5411.github.io/Organic-shop/']],
      media: [['video', W + 'cosmetics/sc-home.mp4', W + 'cosmetics/sc-home.webp', 'The home page shows one scent at a time'], ['img', W + 'cosmetics/sc-shelf.webp', '', 'Body scrubs, filtered by how your skin feels'], ['img', W + 'cosmetics/sc-pdp-m.webp', '', 'Product page on a phone', 'tall']]
    },
    {
      id: 'tallink', name: 'Tallink', kind: 'Campaign · Art direction', color: '#14284b', tab: '#9db7e6', thumb: W + 'tallink/x-landing.webp',
      q: 'Can December wait for a day?',
      status: 'Independent campaign concept', role: 'Idea, art direction, copy in Estonian and English, landing page',
      lead: 'A holiday offer has to compete with a lot of noise. I built the campaign around a quiet image of a ship at night, with its reflection forming a pause symbol.',
      sections: [
        ['One idea across formats', 'I wrote the offer in Estonian and English and adapted the same image for the landing page, portrait film, banners and print.', 1],
        ['From mood to booking', 'The landing page moves from the invitation to pause into the practical details of the trip. Prices and dates are examples for the concept.']
      ],
      actions: [['site', 'See the campaign', 'i-play', 'https://lgf5411.github.io/Talink/']],
media: [['img', W + 'tallink/x-landing.webp', '', 'The ship’s reflection is a pause sign'], ['img', W + 'tallink/banner-wide.webp', '', 'The same image as a wide banner', 'wide'], ['video', W + 'tallink/paus-916.mp4', W + 'tallink/paus-916.jpg', 'Portrait film', 'tall']]
    },
    {
      id: 'pilk', name: 'Pilk', kind: 'Studio identity · Web design', color: '#d97fb0', tab: '#f8d6ea', thumb: W + 'pilk/morph.jpg',
      q: 'Will it still read at 320 × 50?',
      status: 'Personal studio project', role: 'Offer, pricing, identity and a site in three languages',
      lead: 'A single campaign can need dozens of layouts. I wanted people to see how a message survives the smallest placement before they send a brief.',
      sections: [
        ['Move between sizes', 'I designed the offer and pricing, then used a changing banner to show how the same headline, image and call to action fit different proportions.', 1],
        ['A multilingual brief', 'I developed the studio site with Claude in Estonian, English and Russian. The sample campaigns use fictional businesses to demonstrate the service.']
      ],
      actions: [['site', 'Visit Pilk', 'i-play', 'https://lgf5411.github.io/pilk/']],
      media: [['video', W + 'pilk/morph.mp4', W + 'pilk/morph.jpg', 'One banner moving through its sizes'], ['img', W + 'pilk/sizes.webp', '', 'The size guide: every format and the one rule that matters']]
    },
    {
      id: 'restart', hidden: true, name: 'Restart', kind: 'Service design · Booking flow', color: '#7c9cc2', tab: '#dbe8f6', thumb: W + 'restart/hero.webp',
      q: 'What can a repair shop promise up front?',
      status: 'UX course project · Fictional service', role: 'Booking flow in Figma',
      lead: 'A broken laptop creates a difficult first decision. A customer wants to know the price, but a technician needs to examine the device first.',
      sections: [
        ['Make the first commitment clear', 'I designed a booking flow around one fixed fee. The customer agrees to a €20 diagnostic appointment and decides on the repair after receiving a quote.', [1, 2]],
        ['What I would check', 'I’d ask someone to book a diagnostic appointment and explain what they agreed to pay for. Their answer would tell me whether the distinction is clear.']
      ],
      actions: [],
      media: [['img', W + 'restart/hero.webp', '', 'Homepage'], ['img', W + 'restart/price.webp', '', 'One fixed fee'], ['img', W + 'restart/steps.webp', '', 'Booking steps']]
    }
  ];

  // Tiles on Solby's new tab: the live prototypes and case studies.
  var sites = [
    { title: 'Lobby', url: 'https://app.lobby-voice.online/', favicon: 'media/icons/lobby-64.png' },
    { title: 'Bolt prototype', url: 'https://lgf5411.github.io/bolt-web-concept/prototype/' },
    { title: 'Organic Shop', url: 'https://lgf5411.github.io/Organic-shop/' },
    { title: 'Tallink · Paus', url: 'https://lgf5411.github.io/Talink/' },
    { title: 'Guard test', url: 'https://steamcommunlty.com/tradeoffer/new/' },
    { title: 'Pilk', url: 'https://lgf5411.github.io/pilk/' },
    { title: 'Lobby case', url: 'lobby.html' },
    { title: 'Bolt case', url: 'bolt.html' },
    { title: 'PC store case', url: 'pc.html' }
  ];

  return { me: me, projects: projects, sites: sites };
})();
