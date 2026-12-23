// Everyone in the game: prime ministers, presidents, governors general, and famous people who were none of those.
// Each row: [id, full name, short name for small cards, name in a sentence, first and last day of each time in office].
// The id is also the name of the person's picture file. A term with no last day is still going.
// When someone new takes office, add a row here, close the last person's term, and see "Keeping it up to date" in docs/spec.md.
const PRIME_MINISTERS = [
  ['macdonald', 'John A. Macdonald', 'Macdonald', 'Macdonald', '1867-07-01 1873-11-05', '1878-10-17 1891-06-06'],
  ['alexander-mackenzie', 'Alexander Mackenzie', 'A. Mackenzie', 'Alexander Mackenzie', '1873-11-07 1878-10-08'],
  ['abbott', 'John Abbott', 'Abbott', 'Abbott', '1891-06-16 1892-11-24'],
  ['thompson', 'John Thompson', 'Thompson', 'Thompson', '1892-12-05 1894-12-12'],
  ['bowell', 'Mackenzie Bowell', 'Bowell', 'Bowell', '1894-12-21 1896-04-27'],
  ['tupper', 'Charles Tupper', 'Tupper', 'Tupper', '1896-05-01 1896-07-08'],
  ['laurier', 'Wilfrid Laurier', 'Laurier', 'Laurier', '1896-07-11 1911-10-06'],
  ['borden', 'Robert Borden', 'Borden', 'Borden', '1911-10-10 1920-07-10'],
  ['meighen', 'Arthur Meighen', 'Meighen', 'Meighen', '1920-07-10 1921-12-29', '1926-06-29 1926-09-25'],
  ['mackenzie-king', 'Mackenzie King', 'Mackenzie King', 'Mackenzie King', '1921-12-29 1926-06-28', '1926-09-25 1930-08-07', '1935-10-23 1948-11-15'],
  ['bennett', 'R. B. Bennett', 'Bennett', 'Bennett', '1930-08-07 1935-10-23'],
  ['st-laurent', 'Louis St. Laurent', 'St. Laurent', 'St. Laurent', '1948-11-15 1957-06-21'],
  ['diefenbaker', 'John Diefenbaker', 'Diefenbaker', 'Diefenbaker', '1957-06-21 1963-04-22'],
  ['pearson', 'Lester B. Pearson', 'Pearson', 'Pearson', '1963-04-22 1968-04-20'],
  ['pierre-trudeau', 'Pierre Trudeau', 'P. Trudeau', 'Pierre Trudeau', '1968-04-20 1979-06-04', '1980-03-03 1984-06-30'],
  ['clark', 'Joe Clark', 'Clark', 'Clark', '1979-06-04 1980-03-03'],
  ['turner', 'John Turner', 'Turner', 'Turner', '1984-06-30 1984-09-17'],
  ['mulroney', 'Brian Mulroney', 'Mulroney', 'Mulroney', '1984-09-17 1993-06-25'],
  ['campbell', 'Kim Campbell', 'Campbell', 'Campbell', '1993-06-25 1993-11-04'],
  ['chretien', 'Jean Chrétien', 'Chrétien', 'Chrétien', '1993-11-04 2003-12-12'],
  ['martin', 'Paul Martin', 'Martin', 'Martin', '2003-12-12 2006-02-06'],
  ['harper', 'Stephen Harper', 'Harper', 'Harper', '2006-02-06 2015-11-04'],
  ['justin-trudeau', 'Justin Trudeau', 'J. Trudeau', 'Justin Trudeau', '2015-11-04 2025-03-14'],
  ['carney', 'Mark Carney', 'Carney', 'Carney', '2025-03-14'],
];
const PRESIDENTS = [
  ['washington', 'George Washington', 'Washington', 'Washington', '1789-04-30 1797-03-04'],
  ['john-adams', 'John Adams', 'J. Adams', 'John Adams', '1797-03-04 1801-03-04'],
  ['jefferson', 'Thomas Jefferson', 'Jefferson', 'Jefferson', '1801-03-04 1809-03-04'],
  ['madison', 'James Madison', 'Madison', 'Madison', '1809-03-04 1817-03-04'],
  ['monroe', 'James Monroe', 'Monroe', 'Monroe', '1817-03-04 1825-03-04'],
  ['john-quincy-adams', 'John Quincy Adams', 'J. Q. Adams', 'John Quincy Adams', '1825-03-04 1829-03-04'],
  ['jackson', 'Andrew Jackson', 'Jackson', 'Jackson', '1829-03-04 1837-03-04'],
  ['van-buren', 'Martin Van Buren', 'Van Buren', 'Van Buren', '1837-03-04 1841-03-04'],
  ['william-henry-harrison', 'William Henry Harrison', 'W. H. Harrison', 'William Henry Harrison', '1841-03-04 1841-04-04'],
  ['tyler', 'John Tyler', 'Tyler', 'Tyler', '1841-04-04 1845-03-04'],
  ['polk', 'James K. Polk', 'Polk', 'Polk', '1845-03-04 1849-03-04'],
  ['taylor', 'Zachary Taylor', 'Taylor', 'Taylor', '1849-03-04 1850-07-09'],
  ['fillmore', 'Millard Fillmore', 'Fillmore', 'Fillmore', '1850-07-09 1853-03-04'],
  ['pierce', 'Franklin Pierce', 'Pierce', 'Pierce', '1853-03-04 1857-03-04'],
  ['buchanan', 'James Buchanan', 'Buchanan', 'Buchanan', '1857-03-04 1861-03-04'],
  ['lincoln', 'Abraham Lincoln', 'Lincoln', 'Lincoln', '1861-03-04 1865-04-15'],
  ['andrew-johnson', 'Andrew Johnson', 'A. Johnson', 'Andrew Johnson', '1865-04-15 1869-03-04'],
  ['grant', 'Ulysses S. Grant', 'Grant', 'Grant', '1869-03-04 1877-03-04'],
  ['hayes', 'Rutherford B. Hayes', 'Hayes', 'Hayes', '1877-03-04 1881-03-04'],
  ['garfield', 'James A. Garfield', 'Garfield', 'Garfield', '1881-03-04 1881-09-19'],
  ['arthur', 'Chester A. Arthur', 'Arthur', 'Arthur', '1881-09-19 1885-03-04'],
  ['cleveland', 'Grover Cleveland', 'Cleveland', 'Cleveland', '1885-03-04 1889-03-04', '1893-03-04 1897-03-04'],
  ['benjamin-harrison', 'Benjamin Harrison', 'B. Harrison', 'Benjamin Harrison', '1889-03-04 1893-03-04'],
  ['mckinley', 'William McKinley', 'McKinley', 'McKinley', '1897-03-04 1901-09-14'],
  ['theodore-roosevelt', 'Theodore Roosevelt', 'T. Roosevelt', 'Theodore Roosevelt', '1901-09-14 1909-03-04'],
  ['taft', 'William Howard Taft', 'Taft', 'Taft', '1909-03-04 1913-03-04'],
  ['wilson', 'Woodrow Wilson', 'Wilson', 'Wilson', '1913-03-04 1921-03-04'],
  ['harding', 'Warren G. Harding', 'Harding', 'Harding', '1921-03-04 1923-08-02'],
  ['coolidge', 'Calvin Coolidge', 'Coolidge', 'Coolidge', '1923-08-02 1929-03-04'],
  ['hoover', 'Herbert Hoover', 'Hoover', 'Hoover', '1929-03-04 1933-03-04'],
  ['franklin-roosevelt', 'Franklin D. Roosevelt', 'F. Roosevelt', 'Franklin Roosevelt', '1933-03-04 1945-04-12'],
  ['truman', 'Harry S. Truman', 'Truman', 'Truman', '1945-04-12 1953-01-20'],
  ['eisenhower', 'Dwight D. Eisenhower', 'Eisenhower', 'Eisenhower', '1953-01-20 1961-01-20'],
  ['kennedy', 'John F. Kennedy', 'Kennedy', 'Kennedy', '1961-01-20 1963-11-22'],
  ['lyndon-johnson', 'Lyndon B. Johnson', 'L. Johnson', 'Lyndon Johnson', '1963-11-22 1969-01-20'],
  ['nixon', 'Richard Nixon', 'Nixon', 'Nixon', '1969-01-20 1974-08-09'],
  ['ford', 'Gerald Ford', 'Ford', 'Ford', '1974-08-09 1977-01-20'],
  ['carter', 'Jimmy Carter', 'Carter', 'Carter', '1977-01-20 1981-01-20'],
  ['reagan', 'Ronald Reagan', 'Reagan', 'Reagan', '1981-01-20 1989-01-20'],
  ['george-hw-bush', 'George H. W. Bush', 'G. H. W. Bush', 'George H. W. Bush', '1989-01-20 1993-01-20'],
  ['clinton', 'Bill Clinton', 'Clinton', 'Clinton', '1993-01-20 2001-01-20'],
  ['george-w-bush', 'George W. Bush', 'G. W. Bush', 'George W. Bush', '2001-01-20 2009-01-20'],
  ['obama', 'Barack Obama', 'Obama', 'Obama', '2009-01-20 2017-01-20'],
  ['trump', 'Donald Trump', 'Trump', 'Trump', '2017-01-20 2021-01-20', '2025-01-20'],
  ['biden', 'Joe Biden', 'Biden', 'Biden', '2021-01-20 2025-01-20'],
];
// First days are installation dates, from the House of Commons list.
const GOVERNORS_GENERAL = [
  ['monck', 'Lord Monck', 'Monck', 'Lord Monck', '1867-07-01 1868-11-14'],
  ['lisgar', 'Lord Lisgar', 'Lisgar', 'Lord Lisgar', '1869-02-02 1872-06-21'],
  ['dufferin', 'Lord Dufferin', 'Dufferin', 'Lord Dufferin', '1872-06-25 1878-11-14'],
  ['lorne', 'Lord Lorne', 'Lorne', 'Lord Lorne', '1878-11-25 1883-10-22'],
  ['lansdowne', 'Lord Lansdowne', 'Lansdowne', 'Lord Lansdowne', '1883-10-23 1888-05-30'],
  ['stanley', 'Lord Stanley', 'Stanley', 'Lord Stanley', '1888-06-11 1893-09-06'],
  ['aberdeen', 'Lord Aberdeen', 'Aberdeen', 'Lord Aberdeen', '1893-09-18 1898-11-12'],
  ['minto', 'Lord Minto', 'Minto', 'Lord Minto', '1898-11-12 1904-11-18'],
  ['grey', 'Earl Grey', 'Grey', 'Earl Grey', '1904-12-10 1911-10-12'],
  ['connaught', 'Duke of Connaught', 'Connaught', 'the Duke of Connaught', '1911-10-13 1916-10-11'],
  ['devonshire', 'Duke of Devonshire', 'Devonshire', 'the Duke of Devonshire', '1916-11-11 1921-07-19'],
  ['byng', 'Lord Byng', 'Byng', 'Lord Byng', '1921-08-11 1926-09-29'],
  ['willingdon', 'Lord Willingdon', 'Willingdon', 'Lord Willingdon', '1926-10-02 1931-01-16'],
  ['bessborough', 'Lord Bessborough', 'Bessborough', 'Lord Bessborough', '1931-04-04 1935-09-29'],
  ['tweedsmuir', 'Lord Tweedsmuir', 'Tweedsmuir', 'Lord Tweedsmuir', '1935-11-02 1940-02-11'],
  ['athlone', 'Lord Athlone', 'Athlone', 'Lord Athlone', '1940-06-21 1946-03-16'],
  ['alexander', 'Lord Alexander', 'Alexander', 'Lord Alexander', '1946-04-12 1952-01-28'],
  ['massey', 'Vincent Massey', 'Massey', 'Massey', '1952-02-28 1959-09-15'],
  ['vanier', 'Georges Vanier', 'Vanier', 'Vanier', '1959-09-15 1967-03-05'],
  ['michener', 'Roland Michener', 'Michener', 'Michener', '1967-04-17 1974-01-14'],
  ['leger', 'Jules Léger', 'Léger', 'Léger', '1974-01-14 1979-01-22'],
  ['schreyer', 'Edward Schreyer', 'Schreyer', 'Schreyer', '1979-01-22 1984-05-14'],
  ['sauve', 'Jeanne Sauvé', 'Sauvé', 'Sauvé', '1984-05-14 1990-01-29'],
  ['hnatyshyn', 'Ray Hnatyshyn', 'Hnatyshyn', 'Hnatyshyn', '1990-01-29 1995-02-08'],
  ['leblanc', 'Roméo LeBlanc', 'LeBlanc', 'LeBlanc', '1995-02-08 1999-10-07'],
  ['clarkson', 'Adrienne Clarkson', 'Clarkson', 'Clarkson', '1999-10-07 2005-09-27'],
  ['jean', 'Michaëlle Jean', 'Jean', 'Jean', '2005-09-27 2010-10-01'],
  ['johnston', 'David Johnston', 'Johnston', 'Johnston', '2010-10-01 2017-10-02'],
  ['payette', 'Julie Payette', 'Payette', 'Payette', '2017-10-02 2021-01-22'],
  ['simon', 'Mary Simon', 'Simon', 'Simon', '2021-07-26 2026-06-08'],
  ['arbour', 'Louise Arbour', 'Arbour', 'Arbour', '2026-06-08'],
];
// Famous, but never prime minister or president: [id, full name, short name, name in a sentence, country, what they did].
const NEITHER = [
  ['banting', 'Frederick Banting', 'Banting', 'Banting', 'ca', 'shared a Nobel Prize for discovering insulin'],
  ['montgomery', 'Lucy Maud Montgomery', 'Montgomery', 'Montgomery', 'ca', 'wrote Anne of Green Gables'],
  ['george-brown', 'George Brown', 'G. Brown', 'George Brown', 'ca', 'started the Globe newspaper and helped create Canada, but never led it'],
  ['cartier', 'George-Étienne Cartier', 'Cartier', 'Cartier', 'ca', 'was Macdonald\'s Quebec partner in creating Canada, but never led it'],
  ['riel', 'Louis Riel', 'Riel', 'Riel', 'ca', 'led the Métis and helped found Manitoba'],
  ['sandford-fleming', 'Sandford Fleming', 'S. Fleming', 'Sandford Fleming', 'ca', 'pushed for the standard time zones the world uses today'],
  ['mcclung', 'Nellie McClung', 'McClung', 'McClung', 'ca', 'helped women win the vote'],
  ['mccrae', 'John McCrae', 'McCrae', 'McCrae', 'ca', 'wrote the poem In Flanders Fields'],
  ['pauline-johnson', 'Pauline Johnson', 'P. Johnson', 'Pauline Johnson', 'ca', 'was a Mohawk poet and performer'],
  ['tommy-douglas', 'Tommy Douglas', 'T. Douglas', 'Tommy Douglas', 'ca', 'was premier of Saskatchewan, and is called the father of medicare'],
  ['viola-desmond', 'Viola Desmond', 'V. Desmond', 'Viola Desmond', 'ca', 'stood up to segregation in a Nova Scotia movie theater, and is on the $10 bill'],
  ['garneau', 'Marc Garneau', 'Garneau', 'Garneau', 'ca', 'was the first Canadian in space, and later a cabinet minister'],
  ['franklin', 'Benjamin Franklin', 'B. Franklin', 'Benjamin Franklin', 'us', 'helped write the Declaration of Independence and is on the $100 bill, but was never president'],
  ['hamilton', 'Alexander Hamilton', 'Hamilton', 'Hamilton', 'us', 'was the first treasury secretary and is on the $10 bill, but was never president'],
  ['douglass', 'Frederick Douglass', 'F. Douglass', 'Frederick Douglass', 'us', 'escaped slavery and became a famous writer and speaker against it'],
  ['tubman', 'Harriet Tubman', 'Tubman', 'Tubman', 'us', 'led people out of slavery, many of them to Canada'],
  ['martin-luther-king', 'Martin Luther King Jr.', 'M. L. King', 'Martin Luther King Jr.', 'us', 'led the civil rights movement'],
  ['eleanor-roosevelt', 'Eleanor Roosevelt', 'E. Roosevelt', 'Eleanor Roosevelt', 'us', 'was first lady, and led the group that wrote the Universal Declaration of Human Rights'],
  ['edison', 'Thomas Edison', 'Edison', 'Edison', 'us', 'invented the phonograph and a light bulb that lasted'],
  ['earhart', 'Amelia Earhart', 'Earhart', 'Earhart', 'us', 'was the first woman to fly alone across the Atlantic'],
  ['twain', 'Mark Twain', 'Twain', 'Twain', 'us', 'wrote The Adventures of Tom Sawyer'],
  ['armstrong', 'Neil Armstrong', 'Armstrong', 'Armstrong', 'us', 'was the first person to walk on the Moon'],
  ['susan-b-anthony', 'Susan B. Anthony', 'S. B. Anthony', 'Susan B. Anthony', 'us', 'campaigned for women\'s right to vote'],
  ['clay', 'Henry Clay', 'Clay', 'Clay', 'us', 'ran for president three times and lost every time'],
];

// The jobs, which are also the piles in Sort It.
export const JOBS = {
  pm: { name: 'Prime minister', many: 'prime ministers', title: 'prime minister', country: 'ca' },
  us: { name: 'President', many: 'presidents', title: 'president', country: 'us' },
  gg: { name: 'Governor general', many: 'governors general', title: 'governor general', country: 'ca' },
  no: { name: 'Neither', many: 'neither' },
};

export const PEOPLE = {}, CARDS = {}; // by id. A card is one time in office; someone who came back has more than one.
const holders = (rows, job) => rows.forEach(([id, name, short, said, ...spans]) => {
  const p = PEOPLE[id] = { id, name, short, said, job, country: JOBS[job].country, cards: [] };
  spans.forEach((span, i) => {
    const [start, end = null] = span.split(' '), many = spans.length > 1, card = { id: many ? `${id}-${i + 1}` : id, person: id, job, term: many ? i + 1 : 0, start, end };
    CARDS[card.id] = card; p.cards.push(card.id);
  });
});
holders(PRIME_MINISTERS, 'pm'); holders(PRESIDENTS, 'us'); holders(GOVERNORS_GENERAL, 'gg');
for (const [id, name, short, said, country, did] of NEITHER) PEOPLE[id] = { id, name, short, said, job: 'no', country, did, cards: [] };

const day = text => Date.parse(`${text}T00:00Z`) / 864e5;
const inOrder = Object.values(CARDS).sort((a, b) => day(a.start) - day(b.start));
// Ranks decide what counts as in order. People who started within two weeks of each other share a rank, so either order is right.
inOrder.forEach((c, i) => { const was = inOrder[i - 1]; c.rank = !was ? 0 : was.rank + (day(c.start) - day(was.start) > 14 ? 1 : 0); });
// Numbers: Canada counts people, and the US counts terms, so Cleveland is both the 22nd and the 24th president.
for (const job of ['pm', 'gg']) Object.values(PEOPLE).filter(p => p.job === job).forEach((p, i) => p.cards.forEach(c => { CARDS[c].number = i + 1; }));
inOrder.filter(c => c.job === 'us').forEach((c, i) => { c.number = i + 1; });

export const withJob = job => Object.values(PEOPLE).filter(p => p.job === job).map(p => p.id);
export const personOf = id => PEOPLE[CARDS[id]?.person || id];
export const startYear = c => +c.start.slice(0, 4);
export const yearsAsNumber = text => { const y = +text.slice(0, 4), a = Date.UTC(y, 0, 1), b = Date.UTC(y + 1, 0, 1); return y + (Date.parse(`${text}T00:00Z`) - a) / (b - a); };

// Days two people were in office at the same time.
export function overlap(a, b, today = new Date().toISOString().slice(0, 10)) {
  let days = 0;
  for (const x of PEOPLE[a].cards) for (const y of PEOPLE[b].cards) {
    const from = Math.max(day(CARDS[x].start), day(CARDS[y].start)), to = Math.min(day(CARDS[x].end || today), day(CARDS[y].end || today));
    days += Math.max(0, to - from);
  }
  return days;
}

// The three decks players choose from, and the four periods for the timeline modes. A term belongs to the period it started in.
export const DECKS = {
  ca: { name: 'Canada', jobs: ['pm'] },
  us: { name: 'United States', jobs: ['us'] },
  na: { name: 'Canada + US', jobs: ['pm', 'us'] },
};
export const PERIODS = {
  1: { from: 1789, to: 1866, name: '1789–1866' },
  2: { from: 1867, to: 1913, name: '1867–1913' },
  3: { from: 1914, to: 1967, name: '1914–1967' },
  4: { from: 1968, to: 9999, name: '1968 to now' },
};
// A few governors general people may have heard of, who can turn up as "neither" while the governors general switch is off.
export const KNOWN_GG = ['stanley', 'clarkson', 'jean', 'payette'];
