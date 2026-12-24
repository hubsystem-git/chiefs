# Canada & US Leaders Game

A game for learning Canada's 24 prime ministers and the 45 people who've been US president: who they were, what order they came in, and who was leading next door at the time. It's a companion to the [Canada & US Map Game](https://github.com/hubsystem-git/geogame). It's designed for iPad first, and it also plays on phones and computers.

**[Play it here](https://hubsystem-git.github.io/chiefs/)**

![Building a timeline of prime ministers and presidents](docs/screenshot.jpg)

## The games

| Game | What you do | Score |
| --- | --- | --- |
| Learn It | Take a short lesson on one era, then a gentle quiz on it | None |
| Sort It | PM, POTUS or neither? | 1 point each |
| Place It | Build a timeline, one person at a time, with three guesses each | 3, 2 or 1 points |
| Race It | The same, against the clock, with no limit on guesses | Your time |
| Order It | Put five people in order, three times over | 1 point each |
| Match It | Draw lines between leaders from the same years | 1 point each |
| Name It | Work out who it is from a clue, or from a picture once there are some | 1 point each |
| Picture It | Find the face that goes with a name, once there are pictures | 1 point each |

Most games work with Canada, the US, or both together, and a switch adds Canada's 31 governors general. The timeline games can use everyone, one period or a quick 15. People who left office and came back, like Grover Cleveland, get a card for each term. Coaching explains wrong guesses, and it can be switched off.

To put someone on the timeline, drag their card to a gap, or tap the gap and say yes when the game asks. Race It skips the question, so a tap counts right away.

The full rules are in [docs/spec.md](docs/spec.md).

## Adding pictures

Everyone has a placeholder with their name on it for now. To replace one, add a picture to [`pictures/`](pictures/) named for the person, such as `pearson.jpg`. The live site finds it without any other changes. [pictures/README.md](pictures/README.md) has everyone's file name, and what to look for.

Until at least six people in a deck have pictures, Picture It uses the placeholders, so the names give away the answers.

## Playing it

On an iPad, open [the game](https://hubsystem-git.github.io/chiefs/) in Safari and choose Share, then Add to Home Screen, to play it full screen.

It's plain HTML, CSS and JavaScript with no build step, so GitHub Pages can host it as it is, from the `main` branch.

To run it on a computer, start a small web server in this folder and open the address it prints:

```sh
npm start
```

Opening `index.html` by double-clicking won't work, because browsers won't load the game's scripts that way.

## Saved progress

Best scores, finished lessons, settings and one unfinished game are saved in the browser, separately on each device. Nothing is sent anywhere.

**Your progress**, on the start screen, shows what's saved. It gives you a short code to load on another device or keep as a backup, and it can delete everything. It works as it does in the Map Game, but codes only load in the game they came from.

## How it's put together

It shares its design and some of its code with the Map Game.

| Path | What it holds |
| --- | --- |
| `js/people.js` | Everyone in the game: names and dates in office |
| `js/clues.js` | Something to remember each leader by |
| `js/eras.js` | The eras of Learn It, with an introduction to each |
| `js/rules.js` | The rules and scoring of the seven scored games, with no drawing code |
| `js/learning.js` | The rules of Learn It, with no drawing code |
| `js/answers.js` | Reading typed names: nicknames, typos, shared last names |
| `js/words.js` | What the game says after a guess, including coaching |
| `js/pictures.js`, `portrait.js` | Finding pictures, and drawing someone's card |
| `js/chart.js` | The chart of history |
| `js/line.js`, `placing.js` | The growing timeline, and putting someone on it |
| `js/shelf.js` | A row of people to drag into order |
| `js/sortgame.js`, `linegame.js`, `ordergame.js`, `matchgame.js`, `namegame.js`, `picturegame.js` | The game screens |
| `js/erascreen.js`, `lesson.js` | The Learn It screens: picking an era, then the lesson and its quiz |
| `js/start.js`, `results.js`, `parts.js` | The start screen, the end screen and shared pieces |
| `js/store.js`, `code.js`, `progress.js` | Saved progress, progress codes and the "Your progress" menu |
| `css/style.css` | All the styling, light and dark |
| `pictures/` | Pictures of people, and the list of file names |
| `tests/` | Tests for the people, rules, lessons, typed names and progress codes |

```sh
npm test            # check the people, rules, lessons, typed names and codes (needs Node 20 or later)
npm run pictures    # after adding pictures: update the list and the checklist
```

When someone new takes office, see [Keeping it up to date](docs/spec.md#keeping-it-up-to-date).

## Credits

Dates in office come from the House of Commons of Canada's list of governors general, and from Wikipedia's lists of prime ministers and presidents. The typefaces are Libre Caslon and Cabin, used under the SIL Open Font License. Their license texts are in `fonts/`.
