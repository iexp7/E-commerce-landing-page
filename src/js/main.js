import '../scss/styles.scss'
import { Collapse } from 'bootstrap'

const searchForm = document.querySelector('#venue-search')
const venueSelect = document.querySelector('#venue-type')
const travelDate = document.querySelector('#travel-date')
const zipInput = document.querySelector('#zip-code')
const searchResults = document.querySelector('#search-results')
const hotelList = document.querySelector('#hotel-list')
const bookingDialog = document.querySelector('#booking-dialog')
const bookingForm = document.querySelector('#booking-form')
const bookingConfirmation = document.querySelector('#booking-confirmation')
const bookingContent = document.querySelector('#booking-content')
const arrivalInput = document.querySelector('#booking-arrival')
const departureInput = document.querySelector('#booking-departure')
const guestsSelect = document.querySelector('#booking-guests')
const selectedHotel = document.querySelector('#selected-hotel')

let bookingHotel = ''
let bookingPrice = 0

const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000)
const todayValue = localToday.toISOString().slice(0, 10)
travelDate.min = todayValue

document.querySelector('.nav-search').addEventListener('click', () => {
  Collapse.getInstance(document.querySelector('#nav-content'))?.hide()
  searchForm.scrollIntoView({ behavior: 'smooth', block: 'center' })
  venueSelect.focus({ preventScroll: true })
})

document.querySelectorAll('.navbar-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    Collapse.getInstance(document.querySelector('#nav-content'))?.hide()
  })
})

searchForm.addEventListener('submit', (event) => {
  event.preventDefault()

  if (!searchForm.reportValidity()) return

  const venue = venueSelect.value
  const zip = zipInput.value.trim().replace(/[\s-]/g, '').toLowerCase()
  const cards = [...hotelList.querySelectorAll('.hotel-card')]
  let visibleCount = 0

  cards.forEach((card) => {
    const matchesVenue = venue === 'all' || card.dataset.venue === venue
    const matchesZip = !zip || card.dataset.zip.toLowerCase() === zip
    const isVisible = matchesVenue && matchesZip
    card.closest('.col').hidden = !isVisible
    if (isVisible) visibleCount += 1
  })

  if (visibleCount === 0) {
    searchResults.textContent = 'No stays match those details. Try another venue type or ZIP code.'
  } else {
    const dateNote = travelDate.value
      ? ` for ${new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${travelDate.value}T12:00:00`))}`
      : ''
    const locationNote = zip ? ` in ZIP code ${zipInput.value.trim()}` : ''
    searchResults.textContent = `${visibleCount} ${visibleCount === 1 ? 'stay' : 'stays'} found${locationNote}${dateNote}. Select a stay to request a booking.`
  }

  document.querySelector('#hotels').scrollIntoView({ behavior: 'smooth', block: 'start' })
})

document.querySelectorAll('[data-rotate]').forEach((button) => {
  button.addEventListener('click', () => {
    const list = document.getElementById(button.dataset.list)
    if (!list) return

    const items = [...list.children]
    if (items.length < 2) return

    if (button.dataset.rotate === 'next') {
      list.append(items[0])
    } else {
      list.prepend(items[items.length - 1])
    }
  })
})

document.querySelectorAll('.hotel-action').forEach((button) => {
  button.addEventListener('click', () => {
    bookingForm.reset()
    bookingConfirmation.hidden = true
    bookingContent.hidden = false
    const hotel = button.closest('.hotel-card')
    bookingHotel = button.dataset.hotel
    bookingPrice = Number(hotel.dataset.price)
    selectedHotel.textContent = `${bookingHotel} · $${bookingPrice} per night`
    const capacity = Number(hotel.dataset.capacity)
    Array.from(guestsSelect.options).forEach((option) => {
      option.disabled = Number(option.value) > capacity
    })
    guestsSelect.value = String(Math.min(2, capacity))
    arrivalInput.min = todayValue
    departureInput.min = todayValue
    bookingDialog.showModal()
  })
})

arrivalInput.addEventListener('change', () => {
  departureInput.min = arrivalInput.value || todayValue
  if (departureInput.value && departureInput.value <= arrivalInput.value) {
    departureInput.value = ''
  }
})

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!bookingForm.reportValidity()) return

  if (departureInput.value <= arrivalInput.value) {
    departureInput.setCustomValidity('Choose a check-out date after check-in.')
    departureInput.reportValidity()
    departureInput.setCustomValidity('')
    return
  }

  const formatDate = (date) => new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${date}T12:00:00`))
  const nights = Math.round((new Date(`${departureInput.value}T12:00:00`) - new Date(`${arrivalInput.value}T12:00:00`)) / 86_400_000)
  const guests = Number(bookingForm.elements.guests.value)
  const total = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(bookingPrice * nights)

  bookingConfirmation.querySelector('p').textContent = `${bookingHotel} is shortlisted for ${formatDate(arrivalInput.value)} to ${formatDate(departureInput.value)} for ${guests} ${guests === 1 ? 'guest' : 'guests'}. Estimated stay total: ${total}. This is a demo request; no payment was taken.`
  bookingContent.hidden = true
  bookingConfirmation.hidden = false
})

document.querySelector('.dialog-close').addEventListener('click', () => bookingDialog.close())
document.querySelector('[data-close-booking]').addEventListener('click', () => bookingDialog.close())
bookingDialog.addEventListener('click', (event) => {
  if (event.target === bookingDialog) bookingDialog.close()
})

document.querySelector('#newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.currentTarget
  if (!form.reportValidity()) return

  const email = form.elements.email
  document.querySelector('#newsletter-feedback').textContent = `Thanks for subscribing, ${email.value}. The newsletter form is running in demo mode.`
  email.value = ''
})

