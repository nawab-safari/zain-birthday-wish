# zain-birthday-wish

An interactive birthday surprise for Aoun, from Zain. Turn the sound on.

1. **The present**: tap to unwrap it
2. **The cake**: blow out the candles and the party lights come on
3. **The letter**
4. **Balloons**: pop all six to find the wishes
5. **A wish for every month** of the year ahead
6. **Fireworks** that write Aoun's name in the sky

Plain HTML, CSS and JavaScript. No framework, no build step, no outside requests.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Where things are

| To change | Edit |
|---|---|
| Any words: the letter, balloon wishes, monthly wishes | `index.html` |
| Main colours and fonts | top of `css/base.css` |
| The name written by the fireworks | `NAME_IN_SKY` in `js/finale.js` |
| The song, cheering and sound effects | `js/music.js` |
| Balloon counter messages | `js/balloons.js` |

Each part of the page has its own files:

| Part | Style | Behaviour |
|---|---|---|
| Present | `css/present.css` | `js/party.js` |
| Cake and candles | `css/cake.css` | `js/party.js`, `js/confetti.js` |
| Letter | `css/letter.css` | |
| Balloons | `css/balloons.css` | `js/balloons.js` |
| Months | `css/months.css` | `js/months.js` |
| Fireworks | `css/finale.css` | `js/finale.js` |

## Credits

"Happy Birthday to You" is in the public domain and is generated live by the browser.
Fonts are Shrikhand and Alegreya Sans, under the SIL Open Font License (licences in `fonts/`).
