// Game content: change words, prices and people here.

// lv: the rank (place in TITLES, counting from 0) at which a thing turns up. None means from the start.
// kind oven: batch baked in an oven. kind bar: pulled on the espresso machine.
const ITEMS = {
  croissant: { name: 'Croissant', kind: 'oven', cost: 6, n: 4, time: 5, price: 6, unlock: 0 },
  cookie: { name: 'Cookie', kind: 'oven', cost: 4, n: 4, time: 4, price: 5, unlock: 0 },
  bun: { name: 'Cinnamon bun', kind: 'oven', cost: 9, n: 4, time: 6.5, price: 9, unlock: 70 },
  tart: { name: 'Strawberry tart', kind: 'oven', cost: 13, n: 4, time: 7.5, price: 13, unlock: 160 },
  tiramisu: { name: 'Tiramisu', kind: 'oven', cost: 17, n: 4, time: 8.5, price: 17, unlock: 300 },
  cake: { name: 'Red velvet cake', kind: 'oven', cost: 24, n: 4, time: 10, price: 23, unlock: 480 },
  espresso: { name: 'Espresso', kind: 'bar', cost: 2, n: 2, time: 2.6, price: 5, unlock: 0 },
  latte: { name: 'Latte', kind: 'bar', cost: 3, n: 2, time: 3.6, price: 9, unlock: 110 },
  // from the streets and Irani cafés of Mumbai
  cutting: { name: 'Cutting chai', kind: 'bar', cost: 2, n: 2, time: 3, price: 8, unlock: 90 },
  maska: { name: 'Bun maska', kind: 'oven', cost: 8, n: 4, time: 5, price: 10, unlock: 130 },
  vada: { name: 'Vada pav', kind: 'oven', cost: 12, n: 4, time: 6, price: 14, unlock: 240 },
  filter: { name: 'Filter coffee', kind: 'bar', cost: 4, n: 2, time: 3.8, price: 12, unlock: 380, lv: 4 },
  mawa: { name: 'Mawa cake', kind: 'oven', cost: 21, n: 4, time: 8, price: 22, unlock: 520, lv: 4 },
  mocha: { name: 'Mocha', kind: 'bar', cost: 5, n: 2, time: 4.2, price: 13, unlock: 420, lv: 4 },
  eclair: { name: 'Coffee éclair', kind: 'oven', cost: 27, n: 4, time: 9, price: 26, unlock: 620, lv: 4 },
  chai: { name: 'Masala chai', kind: 'bar', cost: 5, n: 2, time: 4.6, price: 15, unlock: 560, lv: 5 },
  macaron: { name: 'Rose macaron', kind: 'oven', cost: 30, n: 4, time: 9.5, price: 29, unlock: 850, lv: 5 },
  affogato: { name: 'Affogato', kind: 'bar', cost: 7, n: 2, time: 5, price: 18, unlock: 900, lv: 6 },
  pie: { name: 'Lemon meringue pie', kind: 'oven', cost: 34, n: 4, time: 10.5, price: 33, unlock: 1100, lv: 6 },
  gateau: { name: 'Midnight gateau', kind: 'oven', cost: 42, n: 4, time: 12, price: 40, unlock: 1500, lv: 7 },
};

const UPGRADES = {
  lights: { name: 'String lights', cost: 60, icon: 'lights', text: 'Customers wait 15% longer.' },
  chair1: { name: 'Another armchair', cost: 90, icon: 'chair', text: 'One more reader upstairs, one more club guest.' },
  oven2: { name: 'Second oven', cost: 110, icon: 'oven', text: 'Bake two things at once.' },
  plants: { name: 'A happy fern', cost: 140, icon: 'plant', text: 'Everyone tips 1 coin more.' },
  bar2: { name: 'Second espresso machine', cost: 170, icon: 'espresso', text: 'Pull two drinks at once.' },
  chair2: { name: 'The big armchair', cost: 220, icon: 'chair', text: 'Another reader, another club guest.' },
  hot: { name: 'Stone oven floor', cost: 240, icon: 'flame', text: 'Everything bakes 25% faster.' },
  record: { name: 'Record player', cost: 260, icon: 'record', text: 'Book clubs start warmer.' },
  cat: { name: 'Crema the shop cat', cost: 320, icon: 'cat', text: 'Nobody minds waiting near a cat. 20% longer.' },
  oven3: { name: 'Third oven', cost: 380, icon: 'oven', text: 'A full wall of ovens.' },
  timer: { name: 'Brass kitchen timer', cost: 450, icon: 'timer', text: 'Golden moments last 2 seconds longer.', lv: 4 },
  lamp: { name: 'Reading lamps', cost: 520, icon: 'lamp', text: 'Readers upstairs leave 5 coins, not 2.', lv: 4 },
  basket: { name: 'Evening basket', cost: 650, icon: 'basket', text: 'Leftovers sell for twice as much.', lv: 5 },
};

const TAGS = {
  romance: ['I want two people to be very stupid about being in love.', 'Something with longing. Serious longing.', 'A love story, but with good arguments in it.'],
  mystery: ['I want to guess who did it and be wrong.', 'Something with clues. I have a pencil ready.', 'Give me a puzzle and a suspicious household.'],
  eerie: ['Something to make the stairs at home feel longer.', 'I would like to be a bit frightened, please.', 'Fog. Dread. That sort of thing.'],
  cosy: ['My week was awful. Something kind, please.', 'I want a book that feels like soup.', 'Something gentle, with a garden or a kitchen in it.'],
  adventure: ['I have been at a desk all week. Take me somewhere.', 'Something with a map in it, or deserving one.', 'I want a journey that goes wrong.'],
  weepy: ['I need a good cry and I have brought tissues.', 'Break my heart. Politely.', 'Something I should not read on a bus.'],
  ideas: ['Something I will still be arguing with on Tuesday.', 'I want my head rearranged a little.', 'A book with one enormous question in it.'],
};
const TAG_NAME = { romance: 'Romance', mystery: 'Mystery', eerie: 'Eerie', cosy: 'Cosy', adventure: 'Adventure', weepy: 'Weepy', ideas: 'Big ideas' };

const BOOKS = {
  pride: { t: 'Pride and Prejudice', a: 'Jane Austen', g: ['romance', 'ideas'], c: '#e58a9b', cost: 0, b: 'Two clever people misjudge each other at several parties.', q: 'When does Elizabeth first suspect she has read someone wrong?' },
  hound: { t: 'The Hound of the Baskervilles', a: 'Arthur Conan Doyle', g: ['mystery', 'eerie'], c: '#2f6ea8', cost: 0, b: 'A family curse, a moor, and very large footprints.', q: 'Did you believe in the curse, even for a page?' },
  frank: { t: 'Frankenstein', a: 'Mary Shelley', g: ['eerie', 'ideas'], c: '#3f8a5a', cost: 0, b: 'A student makes a life and refuses to look after it.', q: 'What did the maker owe the one he made?' },
  anne: { t: 'Anne of Green Gables', a: 'L. M. Montgomery', g: ['cosy', 'weepy'], c: '#c9543f', cost: 0, b: 'An orphan with opinions improves an entire village.', q: 'Who changes more: the girl, or the two who took her in?' },
  treasure: { t: 'Treasure Island', a: 'Robert Louis Stevenson', g: ['adventure', 'mystery'], c: '#ffcf6b', cost: 0, b: 'A map, a mutiny, and a cook nobody should trust.', q: 'Why do we end up half rooting for Long John Silver?' },
  women: { t: 'Little Women', a: 'Louisa May Alcott', g: ['weepy', 'cosy'], c: '#a32a3d', cost: 0, b: 'Four sisters grow up, and not all at the same speed.', q: 'Which sister got the ending she actually wanted?' },
  sultana: { t: "Sultana's Dream", a: 'Begum Rokeya', g: ['ideas', 'adventure'], c: '#8a4fa0', cost: 45, b: 'A nap leads to Ladyland, where women run everything by sunlight.', q: 'What would you keep from Ladyland, and what would you change?' },
  garden: { t: 'The Secret Garden', a: 'Frances Hodgson Burnett', g: ['cosy', 'mystery'], c: '#5ba36f', cost: 45, b: 'A locked door, a robin, and a cross child softening.', q: 'Was it the garden that healed them, or having a secret?' },
  eyre: { t: 'Jane Eyre', a: 'Charlotte Brontë', g: ['romance', 'eerie'], c: '#552015', cost: 60, b: 'A governess, a big house, and noises from upstairs.', q: 'Was she right to leave, and was she right to come back?' },
  alice: { t: "Alice's Adventures in Wonderland", a: 'Lewis Carroll', g: ['adventure', 'ideas'], c: '#7cc0e8', cost: 60, b: 'A sensible girl has a day with no sense in it.', q: 'Is anyone down there actually mad, or only rude?' },
  moon: { t: 'The Moonstone', a: 'Wilkie Collins', g: ['mystery', 'romance'], c: '#f2ac3c', cost: 75, b: 'A stolen diamond, told by everyone who was there.', q: 'Which narrator would you least like to sit next to?' },
  gita: { t: 'Gitanjali', a: 'Rabindranath Tagore', g: ['ideas', 'weepy'], c: '#e07a3c', cost: 75, b: 'Poems to read slowly, by a window, in the rain.', q: 'Which poem felt like it was addressed to you?' },
  wuther: { t: 'Wuthering Heights', a: 'Emily Brontë', g: ['romance', 'eerie'], c: '#4b5a70', cost: 90, b: 'Terrible people, extraordinary weather.', q: 'Is this a love story, or a warning about one?' },
  time: { t: 'The Time Machine', a: 'H. G. Wells', g: ['adventure', 'ideas'], c: '#2aa198', cost: 90, b: 'Dinner guests hear about the year 802,701.', q: 'Would you have got back into the machine?' },
  prince: { t: 'The Little Prince', a: 'Antoine de Saint-Exupéry', g: ['weepy', 'ideas'], c: '#ffe08a', cost: 110, b: 'A pilot, a small visitor, and a demanding rose.', q: 'What have you tamed, and are you still responsible for it?' },
  persuasion: { t: 'Persuasion', a: 'Jane Austen', g: ['romance', 'weepy'], c: '#c27ba0', cost: 130, lv: 4, b: 'Eight years of regret, and one extremely good letter.', q: 'Was she wrong to listen to advice at nineteen?' },
  willows: { t: 'The Wind in the Willows', a: 'Kenneth Grahame', g: ['cosy', 'adventure'], c: '#8fae5d', cost: 130, lv: 4, b: 'A river, a picnic, and a toad who must not drive.', q: 'Why do they all keep forgiving Toad?' },
  holmes: { t: 'The Adventures of Sherlock Holmes', a: 'Arthur Conan Doyle', g: ['mystery', 'ideas'], c: '#3d5a80', cost: 140, lv: 4, b: 'Twelve cases, one violin, a very patient doctor.', q: 'Which case would you have solved before he did?' },
  dracula: { t: 'Dracula', a: 'Bram Stoker', g: ['eerie', 'adventure'], c: '#5c1a2b', cost: 140, lv: 4, b: 'A solicitor should have left at the first howl.', q: 'At what point would you have left the castle?' },
  eighty: { t: 'Around the World in Eighty Days', a: 'Jules Verne', g: ['adventure', 'romance'], c: '#e0a030', cost: 160, lv: 5, b: 'A bet, a timetable, and an elephant.', q: 'What did he actually win at the end?' },
  rabbit: { t: 'The Velveteen Rabbit', a: 'Margery Williams', g: ['weepy', 'cosy'], c: '#d9b99b', cost: 160, lv: 5, b: 'A toy learns what being loved does to your fur.', q: 'What made something Real to you when you were small?' },
  wallpaper: { t: 'The Yellow Wallpaper', a: 'Charlotte Perkins Gilman', g: ['eerie', 'ideas'], c: '#d4b72c', cost: 180, lv: 6, b: 'A rest cure, a locked room, and a pattern that moves.', q: 'When did you stop trusting the husband?' },
  oz: { t: 'The Wonderful Wizard of Oz', a: 'L. Frank Baum', g: ['adventure', 'cosy'], c: '#4fa37a', cost: 180, lv: 6, b: 'Four travellers ask for things they already have.', q: 'Who needed the Wizard least?' },
  view: { t: 'A Room with a View', a: 'E. M. Forster', g: ['romance', 'ideas'], c: '#e9967a', cost: 200, lv: 7, b: 'Florence, a field of violets, and a badly timed kiss.', q: 'Who in this book is being honest first?' },
  carol: { t: 'A Christmas Carol', a: 'Charles Dickens', g: ['eerie', 'cosy'], c: '#9c2f3a', cost: 200, lv: 7, b: 'One miser, four ghosts, no sleep.', q: 'Which of the ghosts would have worked on you?' },
  // Modern favourites
  potter: { t: "Harry Potter and the Philosopher's Stone", a: 'J. K. Rowling', g: ['adventure', 'mystery'], c: '#a3262a', cost: 120, b: 'A boy under the stairs gets some very persistent post.', q: 'Which house would you have begged the hat for?' },
  hobbit: { t: 'The Hobbit', a: 'J. R. R. Tolkien', g: ['adventure', 'cosy'], c: '#4c8a4f', cost: 120, b: 'Thirteen dwarves ruin a perfectly good teatime.', q: 'When does Bilbo stop wishing he were at home?' },
  gatsby: { t: 'The Great Gatsby', a: 'F. Scott Fitzgerald', g: ['romance', 'weepy'], c: '#1f4e79', cost: 110, b: 'Enormous parties, one green light, nobody happy.', q: 'Did he love Daisy, or an idea he had of her?' },
  mocking: { t: 'To Kill a Mockingbird', a: 'Harper Lee', g: ['ideas', 'weepy'], c: '#8c6a3f', cost: 110, b: 'A small town, a trial, and a girl who notices everything.', q: 'What does Scout understand that the adults do not?' },
  orient: { t: 'Murder on the Orient Express', a: 'Agatha Christie', g: ['mystery', 'ideas'], c: '#2b5d8a', cost: 120, b: 'A snowed-in train, a body, and a magnificent moustache.', q: 'Would you have given the answer Poirot gave?' },
  choco: { t: 'Charlie and the Chocolate Factory', a: 'Roald Dahl', g: ['cosy', 'adventure'], c: '#7b3f98', cost: 100, b: 'Five golden tickets and very poor workplace safety.', q: 'Which room would have been your downfall?' },
  narnia: { t: 'The Lion, the Witch and the Wardrobe', a: 'C. S. Lewis', g: ['adventure', 'cosy'], c: '#c8a24a', cost: 110, b: 'Four children find a whole winter behind the coats.', q: 'Would you have taken the Turkish delight?' },
  alchem: { t: 'The Alchemist', a: 'Paulo Coelho', g: ['ideas', 'adventure'], c: '#e0913a', cost: 100, b: 'A shepherd follows a dream all the way to the pyramids.', q: 'Did he need to leave home to find it?' },
  maxcity: { t: 'Maximum City', a: 'Suketu Mehta', g: ['ideas', 'adventure'], c: '#e2b13c', cost: 120, b: 'Mumbai, met one unforgettable person at a time.', q: 'Whose Mumbai was closest to the one you know?' },
  shanta: { t: 'Shantaram', a: 'Gregory David Roberts', g: ['adventure', 'romance'], c: '#b5482f', cost: 130, b: 'A man on the run falls for a city, at great length.', q: 'Was it Karla he loved, or Bombay?' },
  serious: { t: 'Serious Men', a: 'Manu Joseph', g: ['ideas', 'weepy'], c: '#56789a', cost: 120, b: 'A clerk in a Mumbai chawl starts a brilliant rumour.', q: 'Did you want Ayyan to get away with it?' },
  orwell: { t: 'Nineteen Eighty-Four', a: 'George Orwell', g: ['ideas', 'eerie'], c: '#5a5f66', cost: 140, lv: 4, b: 'Somebody is always watching, and the coffee is terrible.', q: 'At what point would you have given in?' },
  matilda: { t: 'Matilda', a: 'Roald Dahl', g: ['cosy', 'ideas'], c: '#f08a4b', cost: 130, lv: 4, b: 'A tiny reader versus a headmistress who throws people.', q: 'Which book would you have handed Matilda next?' },
  none: { t: 'And Then There Were None', a: 'Agatha Christie', g: ['mystery', 'eerie'], c: '#2f4858', cost: 140, lv: 4, b: 'Ten guests, one island, steadily fewer guests.', q: 'Who did you suspect first, and how wrong were you?' },
  stars: { t: 'The Fault in Our Stars', a: 'John Green', g: ['romance', 'weepy'], c: '#3aa0d1', cost: 140, lv: 4, b: 'Two teenagers, one favourite book, all the tissues.', q: 'Which line did you have to put the book down after?' },
  thief: { t: 'The Book Thief', a: 'Markus Zusak', g: ['weepy', 'ideas'], c: '#6d4c5b', cost: 150, lv: 4, b: 'Death tells the story, and is surprisingly tender about it.', q: 'Why does stealing a book feel different here?' },
  hunger: { t: 'The Hunger Games', a: 'Suzanne Collins', g: ['adventure', 'ideas'], c: '#d09a2c', cost: 160, lv: 5, b: 'A girl, a bow, and the worst television ever made.', q: 'How much of it was Katniss acting for the cameras?' },
  rebecca: { t: 'Rebecca', a: 'Daphne du Maurier', g: ['eerie', 'romance'], c: '#8e2f4b', cost: 160, lv: 5, b: 'A new wife, an old house, and a housekeeper who stares.', q: 'Why do you think we never learn the narrator’s name?' },
  malgudi: { t: 'Malgudi Days', a: 'R. K. Narayan', g: ['cosy', 'ideas'], c: '#d97b4a', cost: 150, lv: 5, b: 'Small stories from a town you will swear you visited.', q: 'Who in Malgudi would be a regular here?' },
  small: { t: 'The God of Small Things', a: 'Arundhati Roy', g: ['weepy', 'romance'], c: '#3c7a6b', cost: 170, lv: 5, b: 'Twins, a river, and rules about who may be loved.', q: 'Which small thing stayed with you the longest?' },
  ring: { t: 'The Fellowship of the Ring', a: 'J. R. R. Tolkien', g: ['adventure', 'eerie'], c: '#b58b2a', cost: 190, lv: 6, b: 'Nine walkers, one ring, several excellent meals.', q: 'Who in the Fellowship would you trust with it?' },
  vinci: { t: 'The Da Vinci Code', a: 'Dan Brown', g: ['mystery', 'adventure'], c: '#9a3b2e', cost: 180, lv: 6, b: 'A professor runs around Paris solving things quickly.', q: 'Which clue did you solve before they did?' },
  kite: { t: 'The Kite Runner', a: 'Khaled Hosseini', g: ['weepy', 'ideas'], c: '#4f86b8', cost: 190, lv: 6, b: 'Two boys in Kabul, and one afternoon that never ends.', q: 'Does Amir manage to make it right?' },
  howl: { t: 'Howl’s Moving Castle', a: 'Diana Wynne Jones', g: ['romance', 'cosy'], c: '#5f9ea0', cost: 200, lv: 7, b: 'A cursed hatmaker tidies up after a very vain wizard.', q: 'When did Sophie start casting spells herself?' },
  midnight: { t: 'Midnight’s Children', a: 'Salman Rushdie', g: ['ideas', 'adventure'], c: '#3b3a6e', cost: 210, lv: 7, b: 'Born at the stroke of midnight, along with a country.', q: 'How much of Saleem’s story do you believe?' },
  shining: { t: 'The Shining', a: 'Stephen King', g: ['eerie', 'mystery'], c: '#b3382c', cost: 210, lv: 7, b: 'A quiet winter job at a hotel with opinions.', q: 'Was it the hotel, or was it Jack all along?' },
};

// Regulars: they visit, become friends, and come to the club.
const S = { a: '#ffdcc8', b: '#e8b48c', c: '#b97a50', d: '#7d4a2e', e: '#f3c9a5' };
const REGULARS = {
  odette: { name: 'Odette', line: 'Drove the number 9 tram for thirty years.', g: ['mystery', 'romance'], fav: 'tart', look: { skin: S.a, hair: '#d9d3dc', style: 'bun', top: '#8a4fa0', trim: '#ffcf6b', glasses: 1 } },
  bram: { name: 'Bram', line: 'Sixteen, all black clothes, scared of moths.', g: ['eerie', 'adventure'], fav: 'cookie', look: { skin: S.a, hair: '#3b3146', style: 'beanie', top: '#3b3146', trim: '#e5506a' } },
  farida: { name: 'Farida', line: 'Night nurse. Reads on the last quiet hour.', g: ['cosy', 'weepy'], fav: 'bun', look: { skin: S.b, hair: '#2aa198', style: 'hijab', top: '#dff3f0', trim: '#2aa198' } },
  desmond: { name: 'Desmond', line: 'Repairs clocks. Arrives exactly on time.', g: ['ideas', 'mystery'], fav: 'espresso', look: { skin: S.d, hair: '#cfc8cf', style: 'bald', top: '#c9543f', trim: '#ffecef' } },
  ines: { name: 'Ines', line: 'Botanist. Has soil on everything she owns.', g: ['cosy', 'adventure'], fav: 'croissant', look: { skin: S.e, hair: '#c9543f', style: 'curls', top: '#3f8a5a', trim: '#ffcf6b' } },
  joon: { name: 'Joon', line: 'Second violin. Cries at overtures.', g: ['romance', 'weepy'], fav: 'latte', look: { skin: S.e, hair: '#241c28', style: 'short', top: '#f2ac3c', trim: '#fff', glasses: 1 } },
  tolu: { name: 'Tolu', line: 'Studies philosophy and will tell you so.', g: ['ideas', 'eerie'], fav: 'tiramisu', look: { skin: S.d, hair: '#2a1a18', style: 'curls', top: '#e5506a', trim: '#ffecef' } },
  meera: { name: 'Meera', line: 'Runs marathons. Reads only on trains.', g: ['adventure', 'romance'], fav: 'cake', look: { skin: S.c, hair: '#241418', style: 'pony', top: '#2f6ea8', trim: '#ffcf6b' } },
  kabir: { name: 'Kabir', line: 'Dabbawala. Has never once been late.', g: ['adventure', 'mystery'], fav: 'cutting', look: { skin: S.c, hair: '#ffffff', style: 'beanie', top: '#f5e3d2', trim: '#2f6ea8' } },
  zubin: { name: 'Zubin', line: 'Runs an Irani café. Calls yours the competition.', g: ['cosy', 'ideas'], fav: 'maska', look: { skin: S.e, hair: '#8d8792', style: 'bald', top: '#4b5a70', trim: '#fff', glasses: 1 } },
  tara: { name: 'Tara', line: 'Finishes a chapter between Dadar and Churchgate.', g: ['weepy', 'mystery'], fav: 'vada', look: { skin: S.b, hair: '#241c28', style: 'long', top: '#e5506a', trim: '#ffcf6b' } },
  noor: { name: 'Noor', line: 'Paints shop signs. Judges yours, kindly.', g: ['romance', 'ideas'], fav: 'eclair', lv: 4, look: { skin: S.c, hair: '#e5506a', style: 'hijab', top: '#f5e3d2', trim: '#e5506a', glasses: 1 } },
  gus: { name: 'Gus', line: 'Retired lighthouse keeper. Sleeps badly on land.', g: ['eerie', 'weepy'], fav: 'mocha', lv: 4, look: { skin: S.a, hair: '#2f6ea8', style: 'beanie', top: '#f2ac3c', trim: '#02315c' } },
  pilar: { name: 'Pilar', line: 'Detective, off duty. Mostly off duty.', g: ['mystery', 'cosy'], fav: 'chai', lv: 5, look: { skin: S.b, hair: '#241c28', style: 'bob', top: '#4b5a70', trim: '#ffecef' } },
  theo: { name: 'Theo', line: 'Draws maps of places that closed down.', g: ['adventure', 'ideas'], fav: 'pie', lv: 6, look: { skin: S.d, hair: '#552015', style: 'short', top: '#2aa198', trim: '#ffcf6b', glasses: 1 } },
};
const LOOKS = { skin: Object.values(S), hair: ['#241c28', '#552015', '#b5733a', '#e3b15c', '#8d8792', '#8c2f3c'], style: ['short', 'bob', 'long', 'bun', 'pony', 'curls', 'beanie'], top: ['#e58a9b', '#2f6ea8', '#3f8a5a', '#f2ac3c', '#c9543f', '#8a4fa0', '#f5e3d2', '#4b5a70'], trim: ['#fff', '#ffcf6b', '#ffecef', '#17101a'] };

// Book club moments. {n} is the guest in the spotlight. [what Nisha does, warmth, what happens]
const MOMENTS = [
  { w: ['farida', 'joon', 'ines'], t: '{n} keeps breathing in to speak, then not speaking.', o: [['Top up their cup and ask quietly', 15, '{n} tells you first. Then, a little louder, tells everyone.'], ['“{n}! Your turn!”', -5, '{n} says it has all been said already. It has not.'], ['Leave them be', 3, 'The moment passes. {n} writes something on a napkin.']] },
  { w: ['tolu', 'desmond'], t: '{n} has been explaining the same point for six minutes.', o: [['Ask who in the book would disagree', 15, '{n} stops, grins, and argues against themself. Everyone joins in.'], ['Say time is up', 2, '{n} stops. So does everybody else, for a bit.'], ['Nod until it ends', -4, 'It does not end.']] },
  { w: ['bram', 'tolu', 'odette', 'meera'], t: '“I hated the main character,” says {n}. The room goes still.', o: [['“Good. Tell us exactly when it started”', 15, '{n} has page numbers. The room wakes right up.'], ['Defend the character', 4, 'A decent argument, mostly between the two of you.'], ['Change the subject', -5, '{n} puts the book in their bag.']] },
  { t: '{n} admits, very quietly, to not finishing the book.', o: [['“Perfect. Guess the ending for us”', 15, 'The guess is better than the real ending. Cheering.'], ['“That is fine”', 6, '{n} relaxes and takes another bite of cake.'], ['Act surprised', -6, '{n} studies the rug.']] },
  { t: 'Two people start talking at once, then both say “no, you go”.', o: [['Pick one, and promise the other is next', 14, 'You keep the promise. Both points turn out to be the same point.'], ['Wait for them to sort it out', 1, 'They say “no, you go” three more times.'], ['Go ahead and speak yourself', -4, 'Everyone listens politely.']] },
  { w: ['joon', 'farida', 'odette'], t: '{n} is crying a little at chapter twelve.', o: [['Pass the napkins and read the passage aloud', 15, 'Now everyone is crying. It is the best part of the evening.'], ['Ask if they need some air', 4, '{n} laughs and says no, this is why they came.'], ['Skip to chapter thirteen', -5, 'Nobody wanted to skip chapter twelve.']] },
  { t: 'The talk has wandered off to somebody’s noisy neighbour.', o: [['“Which character is that neighbour?”', 15, 'An immediate, unanimous answer. Back to the book, louder than before.'], ['Let it run for a while', 5, 'It is a very good story about a trombone.'], ['“Back to the book, please”', -2, 'Everyone sits up straight, like a classroom.']] },
  { t: 'The rain gets heavy and everyone looks at the window.', o: [['Turn down the lamp and read a page aloud', 14, 'You could hear a crumb drop.'], ['Put the kettle on', 7, 'A good sound to have under a conversation.'], ['Raise your voice over it', -4, 'The rain wins.']] },
  { w: ['bram', 'meera', 'ines'], t: '{n} has drawn a map of the whole story.', o: [['Lay it on the rug and gather round it', 15, 'Four people are on the floor within a minute.'], ['Say it is lovely', 5, '{n} goes pink and passes it along.'], ['Ask about the theme instead', -5, 'The map goes back into the bag.']] },
  { w: ['desmond', 'odette'], t: '“In my day,” says {n}, “people read this differently.”', o: [['“How did you read it back then?”', 15, '{n} produces a copy with forty-year-old notes in the margins.'], ['“How do we read it now?”', 7, 'A thoughtful answer from the other side of the rug.'], ['“Times change”', -4, 'They do. Silence falls.']] },
  { t: '{n} asks what you thought of it, Nisha.', o: [['Tell them about the line you underlined', 15, 'Three other people underlined the same one.'], ['“I want to hear you first”', 4, 'Fair, if a little sneaky.'], ['Say it was nice', -3, 'They were hoping for more than nice.']] },
  { w: ['tara', 'kabir'], t: '{n} arrives late and drenched. The trains have stopped again.', o: [['Hand over a towel and a hot cutting chai', 15, '{n} tells the whole journey. It is better than chapter nine.'], ['Save them the dry chair', 7, 'A grateful, slightly squelchy sit-down.'], ['Carry on reading', -5, 'Drip. Drip. Drip.']] },
  { w: ['zubin', 'farida', 'tara'], t: '{n} dips their bun in the chai and the whole room watches.', o: [['Dip yours too', 15, 'Within a minute everyone is dipping. Nobody regrets it.'], ['Offer a spoon', 3, '{n} looks at the spoon with pity.'], ['Point out the crumbs', -5, '{n} dips more quietly.']] },
  { w: ['gus', 'bram'], t: 'The lamp flickers. {n} says, “It does that when someone is lying.”', o: [['“Then who in the book made it flicker?”', 15, 'Everyone accuses a different character. The lamp behaves itself.'], ['Change the bulb', 3, 'Practical. A little less magical.'], ['Laugh it off', -4, '{n} was not joking.']] },
  { w: ['pilar', 'noor'], t: '{n} has spotted a detail that nobody else noticed.', o: [['Have everyone find the page', 15, 'Pages turn all at once. Someone gasps.'], ['“Well spotted”', 5, '{n} nods, and lets it rest there.'], ['Say it is probably nothing', -6, 'It was not nothing.']] },
  { w: ['theo', 'noor', 'gus'], t: '{n} is new to the circle and has sat by the door.', o: [['Swap seats so they are in the middle', 15, 'By the second cup {n} is finishing other people’s sentences.'], ['Wave', 5, '{n} waves back and moves one chair closer.'], ['Ask them to shut the door', -5, 'They do. From the inside, luckily.']] },
];
const CLOSERS = { t: 'The cups are empty and it is nearly ten. How do you end the evening?', o: [['Everyone reads out one favourite line', 14, 'Somebody reads the last line last. Nobody moves for a moment.'], ['Vote on the next book', 8, 'A close vote. There will be lobbying all week.'], ['Start stacking chairs', -4, 'They take the hint.']] };

const TITLES = [[0, 'Corner secret'], [30, 'Local favourite'], [90, 'Worth the detour'], [190, 'Talk of the town'], [340, 'City institution'], [600, 'Name on the map'], [850, 'Written up abroad'], [1200, 'A reason to visit'], [1700, 'Living legend']];

// From City institution on, every week has its own mood.
// wait and rush multiply patience and the gap between customers; pay is extra coins per customer; book and bar are the chance of that kind of order.
const EVENTS = [
  { name: 'Monsoon week', look: 'rain', text: 'Everyone ducks in from the rain, and most of them want a book.', wait: 1.2, book: .3 },
  { name: 'Festival week', look: 'fest', text: 'Marigolds on every door, and everyone pays 3 coins extra.', rush: .85, pay: 3 },
  { name: 'Exam week', look: 'exam', text: 'Students everywhere. Keep the drinks coming.', bar: .35, pay: 1 },
  { name: 'Slow week', look: 'slow', text: 'Fewer people, in no hurry, paying 4 coins extra.', wait: 1.3, rush: 1.2, pay: 4 },
];

const STAMPS = {
  first: ['Opening day', 'Close the shop for the first time'],
  perfect: ['Golden touch', 'Take out 25 things at the perfect moment'],
  lend: ['Matchmaker', 'Match 20 readers to the right book'],
  club5: ['Full heart', 'Host a five-star book club'],
  clubs4: ['A month of Saturdays', 'Host four book clubs'],
  calm: ['Nobody left waiting', 'Finish a day with no walk-outs'],
  friend: ['On first-name terms', 'Reach five hearts with a regular'],
  shelf: ['No room on the shelf', 'Own every book'],
  cat: ['Management', 'Bring Crema home'],
  served: ['Familiar faces', 'Serve 750 customers'],
  clubs10: ['Ten Saturdays', 'Host ten book clubs'],
  menu: ['The whole cookbook', 'Learn every recipe'],
  friends: ['Everybody’s Nisha', 'Reach five hearts with every regular'],
  legend: ['Living legend', 'Reach the very top rank'],
};
