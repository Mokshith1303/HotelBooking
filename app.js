const searchForm = document.querySelector('#search-form');
const destinationInput = document.querySelector('#destination');
const checkInInput = document.querySelector('#check-in');
const checkOutInput = document.querySelector('#check-out');
const stayCards = [...document.querySelectorAll('.stay-card')];
const filterButtons = [...document.querySelectorAll('.filter-chip')];
const emptyState = document.querySelector('#empty-state');
const searchSummary = document.querySelector('#search-summary');
const bookingDialog = document.querySelector('#booking-dialog');
const dialogMessage = document.querySelector('#dialog-message');

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const toDateValue = (date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
};

checkInInput.min = toDateValue(today);
checkInInput.value = toDateValue(today);
checkOutInput.min = toDateValue(tomorrow);
checkOutInput.value = toDateValue(tomorrow);

checkInInput.addEventListener('change', () => {
  const nextDay = new Date(`${checkInInput.value}T00:00:00`);
  nextDay.setDate(nextDay.getDate() + 1);
  checkOutInput.min = toDateValue(nextDay);
  if (checkOutInput.value < checkOutInput.min) {
    checkOutInput.value = checkOutInput.min;
  }
});

let activeCategory = 'all';
let activeDestination = '';

function updateStays() {
  const query = activeDestination.trim().toLowerCase();
  let visibleCount = 0;

  stayCards.forEach((card) => {
    const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
    const matchesDestination = !query || `${card.dataset.location} ${card.querySelector('h3').textContent.toLowerCase()}`.includes(query);
    const visible = matchesCategory && matchesDestination;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  emptyState.hidden = visibleCount > 0;
  const guestCount = document.querySelector('#guests').value;
  searchSummary.textContent = activeDestination
    ? `${visibleCount} ${visibleCount === 1 ? 'stay' : 'stays'} found for “${activeDestination}” · ${guestCount} ${guestCount === '1' ? 'guest' : 'guests'}`
    : '';
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!searchForm.reportValidity()) return;

  if (checkOutInput.value <= checkInInput.value) {
    checkOutInput.setCustomValidity('Check-out must be after check-in.');
    checkOutInput.reportValidity();
    checkOutInput.setCustomValidity('');
    return;
  }

  activeDestination = destinationInput.value;
  activeCategory = 'all';
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === 'all';
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  updateStays();
  document.querySelector('#stays').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.filter;
    activeDestination = '';
    destinationInput.value = '';
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    updateStays();
  });
});

document.querySelectorAll('.save-button').forEach((button) => {
  button.addEventListener('click', (event) => {
    event.preventDefault();
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? '♥' : '♡';
  });
});

document.querySelectorAll('.stay-card .stay-image').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.target.closest('.save-button')) return;
    event.preventDefault();
    const card = link.closest('.stay-card');
    const propertyName = card.querySelector('h3').textContent;
    const location = card.querySelector('.stay-location').textContent.split('·')[0].trim();
    const guests = document.querySelector('#guests').value;
    dialogMessage.textContent = `${propertyName} in ${location} is ready to explore. Your dates are ${checkInInput.value} to ${checkOutInput.value} for ${guests} ${guests === '1' ? 'guest' : 'guests'}.`;
    bookingDialog.showModal();
  });
});

document.querySelector('#dialog-done').addEventListener('click', () => bookingDialog.close());
document.querySelector('#current-year').textContent = String(new Date().getFullYear());
