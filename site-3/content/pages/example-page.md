---
title: Example page (every block)
description: A draft showing every block you can add to a page. Copy what you need into your own page.
banner: false
published: false
---

::hero
---
label: Example
heading: A big heading for the top of a page
text: A short paragraph introducing the page. Replace this with your own words.
image: /site-3/hero.jpg
buttonText: Contact us
buttonLink: /contact
button2Text: Our programmes
button2Link: /projects
---
::

Plain text can go between blocks: **bold**, *italic*, lists and [links](/contact).

::numbers
---
label: In numbers
heading: What we have achieved
items:
  - value: "1,000+"
    label: People reached
  - value: "12"
    label: Counties
  - value: "25"
    label: Partners
---
::

::steps
---
label: How it works
heading: Three simple steps
items:
  - title: First step
    text: Describe the first step.
  - title: Second step
    text: Describe the second step.
  - title: Third step
    text: Describe the third step.
buttonText: Get started
buttonLink: /contact
---
::

::text-image
---
heading: Text beside a photo
image: /site-3/programme.jpg
imageSide: left
---
This text is typed inside the block, so it can have **bold** words and several paragraphs.
::

::cards
---
label: Highlights
heading: Cards side by side
items:
  - title: First card
    text: A short description.
    image: /site-3/programme.jpg
    link: /projects
  - title: Second card
    text: A short description.
    image: /site-3/news.jpg
    link: /news
  - title: Third card
    text: A short description.
    image: /site-3/hero.jpg
---
::

::youtube-video
---
video: M4IqY-1SM9o
label: Video
title: A video
---
::

::gallery
---
heading: Photos
images:
  - src: /site-3/hero.jpg
  - src: /site-3/programme.jpg
  - src: /site-3/news.jpg
---
::

::timeline
---
label: Our history
heading: Our journey
items:
  - date: "2020"
    tag: Founding
    title: Where it started
    text: Describe the first milestone.
  - date: Today
    title: Where we are now
    text: Describe the latest milestone.
---
::

::quote
---
label: A message
heading: From our founder
quote: A short, memorable quote.
name: Name Surname
role: Founder
---
Longer text from the person can go here.
::

::faq
---
heading: Questions people ask
items:
  - question: A common question?
    answer: The answer to it.
---
::

::programmes-list{count="3" heading="Our programmes"}
::

::latest-news{count="3" heading="Latest news"}
::

::call-to-action
---
heading: Ready to get involved?
text: A short line encouraging visitors to act.
buttonText: Contact us
buttonLink: /contact
---
::

::contact-details{heading="Where to find us" label="Find us"}
::

::stories-list{heading="Member stories"}
::

::contact-form{:map="false"}
::

::join-form{heading="Register your interest" anchor="example-join"}
::

