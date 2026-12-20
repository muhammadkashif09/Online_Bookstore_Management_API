const palettes = [
  { bg: '#dce8f6', deep: '#244a79' }, { bg: '#e2e7f0', deep: '#243248' },
  { bg: '#d7e6ee', deep: '#315d76' }, { bg: '#e1e6f3', deep: '#444f82' },
  { bg: '#d8e2f0', deep: '#263b61' }, { bg: '#e0e8eb', deep: '#3b5968' },
  { bg: '#dbe3ee', deep: '#344863' }, { bg: '#e5e9f0', deep: '#4a5364' }
];
const sampleBooks = [
  { _id:'sample-1', title:'The Midnight Library', author:'Matt Haig', genre:'Fiction', price:2850, featured:true, description:'Between life and death there is a library, and within that library, the shelves go on forever.' },
  { _id:'sample-2', title:'The Things You Can See Only When You Slow Down', author:'Haemin Sunim', genre:'Self-help', price:2400, description:'A gentle invitation to pause and notice the beauty of an ordinary day.' },
  { _id:'sample-3', title:'Milk and Honey', author:'Rupi Kaur', genre:'Poetry', price:1950, description:'A collection about survival, love and the sweetness of finding yourself.' },
  { _id:'sample-4', title:'Before the Coffee Gets Cold', author:'Toshikazu Kawaguchi', genre:'Fiction', price:2650, featured:true, description:'A little café in Tokyo serves a cup with the power to take you back in time.' },
  { _id:'sample-5', title:'Atomic Habits', author:'James Clear', genre:'Self-help', price:3200, description:'Small, steady changes can add up to remarkable results.' },
  { _id:'sample-6', title:'The Book of Delights', author:'Ross Gay', genre:'Poetry', price:2750, description:'One hundred small celebrations of the everyday, gathered with warmth.' },
  { _id:'sample-7', title:'A Man Called Ove', author:'Fredrik Backman', genre:'Fiction', price:2900, description:'A grumpy neighbour, a new family and the unexpected shape of belonging.' },
  { _id:'sample-8', title:'Maybe You Should Talk to Someone', author:'Lori Gottlieb', genre:'Self-help', price:3400, description:'A therapist learns that every person has a story still being written.' }
];
const grid = document.querySelector('#book-grid');
const empty = document.querySelector('#empty-state');
const count = document.querySelector('#book-count');
let books = [];
let activeGenre = 'all';
let query = '';
let bagCount = Number(localStorage.getItem('kp-bag-count') || 0);
document.querySelector('#bag-count').textContent = bagCount;

const money = (amount) => `Rs ${Number(amount).toLocaleString('en-PK')}`;
function render() {
  const filtered = books.filter((book) => (activeGenre === 'all' || book.genre?.toLowerCase() === activeGenre.toLowerCase()) && `${book.title} ${book.author} ${book.genre}`.toLowerCase().includes(query));
  grid.replaceChildren();
  empty.hidden = filtered.length !== 0;
  grid.hidden = filtered.length === 0;
  count.textContent = filtered.length ? `Showing ${filtered.length} thoughtful ${filtered.length === 1 ? 'read' : 'reads'}` : 'A little something for every kind of reader.';
  filtered.forEach((book, index) => {
    const palette = palettes[index % palettes.length];
    const card = document.createElement('article');
    card.className = 'book-card';
    card.style.animationDelay = `${index * 40}ms`;
    card.innerHTML = `<div class="book-art" style="--cover:${palette.bg};--cover-deep:${palette.deep}">${book.featured ? '<span class="book-label">Staff pick</span>' : ''}<div class="book-cover"><span class="cover-title"></span><span class="cover-author"></span></div></div><div class="book-info"><div class="book-meta"><div><h3></h3><div class="book-author"></div></div><span class="price"></span></div><div class="book-genre"></div></div>`;
    card.querySelector('.cover-title').textContent = book.title;
    card.querySelector('.cover-author').textContent = book.author;
    card.querySelector('.book-info h3').textContent = book.title;
    card.querySelector('.book-author').textContent = book.author;
    card.querySelector('.price').textContent = money(book.price);
    card.querySelector('.book-genre').textContent = book.genre || 'A good story';
    card.addEventListener('click', () => {
      bagCount += 1;
      localStorage.setItem('kp-bag-count', String(bagCount));
      document.querySelector('#bag-count').textContent = bagCount;
      const label = card.querySelector('.book-label') || document.createElement('span');
      label.className = 'book-label';
      label.textContent = 'Added to your bag';
      card.querySelector('.book-art').append(label);
      window.setTimeout(() => label.remove(), 1400);
    });
    card.setAttribute('title', `${book.title} by ${book.author} — click to add to your bag`);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); card.click(); } });
    grid.append(card);
  });
}

async function loadBooks() {
  try {
    const response = await fetch('/api/books?limit=50');
    if (!response.ok) throw new Error('Catalogue is not connected yet');
    const result = await response.json();
    books = result.data?.length ? result.data : sampleBooks;
  } catch { books = sampleBooks; }
  render();
}

document.querySelector('#filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-genre]');
  if (!button) return;
  activeGenre = button.dataset.genre;
  document.querySelectorAll('.filter').forEach((filter) => filter.classList.toggle('active', filter === button));
  render();
});
document.querySelector('#search').addEventListener('input', (event) => { query = event.target.value.trim().toLowerCase(); render(); });
document.querySelector('#reset-search').addEventListener('click', () => {
  query = '';
  activeGenre = 'all';
  document.querySelector('#search').value = '';
  document.querySelectorAll('.filter').forEach((filter) => filter.classList.toggle('active', filter.dataset.genre === 'all'));
  render();
});
document.querySelector('#menu-toggle').addEventListener('click', (event) => {
  const nav = document.querySelector('.desktop-nav');
  const open = nav.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(open));
  event.currentTarget.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
document.querySelectorAll('.desktop-nav a').forEach((link) => link.addEventListener('click', () => {
  document.querySelector('.desktop-nav').classList.remove('open');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
}));
document.querySelector('#newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#newsletter-message').textContent = 'You’re on the list. Watch your inbox for a little bookish joy ✳';
  event.currentTarget.reset();
});
loadBooks();
