/**
 * Your trip. This one file drives the whole site: the hero scene, colours, countdown,
 * itinerary, tips, packing list and link preview.
 *
 * Start fresh with `yarn new-trip` (a wizard that rewrites this file), or edit by hand;
 * your editor will autocomplete every option. Dates are "YYYY-MM-DD" and times are
 * 24h "HH:MM", both in the trip's own `timezone`.
 *
 * Preview other looks without editing: add ?scene=beach&palette=coastal&season=summer to the URL.
 */
import { defineTrip } from './lib/types.ts'

export default defineTrip({
  title: 'Lake Tahoe',
  subtitle: 'A Winter Cabin Weekend',
  place: 'South Lake Tahoe, California',
  tripType: 'couple',
  people: [
    { name: 'Alex', skin: 'medium', hair: '#2b1d16', hairStyle: 'long' },
    { name: 'Sam', skin: 'light', hair: '#8a5a32', hairStyle: 'short' },
  ],
  pet: { name: 'Biscuit', kind: 'dog', fur: '#c98d4e', sweater: true, pronoun: 'he' },

  scene: 'mountain-cabin',
  palette: 'alpine',
  season: 'winter',
  snow: true,

  timezone: 'America/Los_Angeles',
  location: { lat: 38.9399, lon: -119.9772 },
  units: 'imperial',
  forecastFallback: 'Cold and crisp: highs in the 40s, lows in the 20s. Pack layers.',

  stay: {
    name: 'Lakeside cabin',
    checkIn: { date: '2027-02-12', time: '16:00' },
    checkOut: { date: '2027-02-14', time: '11:00' },
  },
  sunset: '~5:35 PM',
  info: { url: 'https://visitlaketahoe.com', label: 'visitlaketahoe.com' },

  loveNote: {
    to: 'Alex',
    from: 'Sam',
    body: `Happy Valentine's weekend. No phones, no plans we have to keep, just us, a fire and a very spoiled dog.

Thank you for every adventure so far. Here's to the next one.`,
  },

  days: [
    {
      date: '2027-02-12',
      theme: 'Arrive & get cozy',
      items: [
        {
          time: '4:00 PM',
          start: '16:00',
          end: '17:00',
          icon: 'cabin',
          aside: 'home sweet cabin',
          title: 'Check in to the cabin',
          description: 'Unpack, light the fire and claim the good blanket before Biscuit does.',
        },
        {
          time: '5:30 PM',
          start: '17:15',
          end: '18:15',
          icon: 'sunset',
          aside: 'bring the camera!',
          title: 'Sunset by the lake',
          description: 'A short walk down to the shore to watch the peaks turn pink.',
          tag: 'Free',
        },
        {
          time: 'Evening',
          start: '18:30',
          end: '21:00',
          icon: 'dinner',
          title: 'Dinner in town',
          description: 'Somewhere warm with a window seat. Ask which spots have a dog-friendly patio.',
          tag: 'Book ahead',
        },
      ],
    },
    {
      date: '2027-02-13',
      theme: 'Snow day',
      items: [
        {
          time: 'Morning',
          start: '08:30',
          end: '10:00',
          icon: 'coffee',
          aside: 'pancakes, obviously',
          title: 'Slow breakfast',
          description: 'Coffee on the deck if it is sunny, by the fire if it is not.',
        },
        {
          time: '10:30 AM',
          start: '10:30',
          end: '13:00',
          icon: 'hike',
          title: 'Snowshoe walk',
          description: 'An easy, flat trail with lake views. Rent snowshoes in town the day before.',
          note: 'Check trail conditions first',
          alternatives: [
            {
              icon: 'mountain',
              title: 'Gondola ride',
              description: 'Up the mountain for the view and a hot chocolate at the top.',
              tag: 'Book ahead',
            },
          ],
        },
        {
          time: 'Afternoon',
          start: '13:30',
          end: '16:30',
          icon: 'shopping',
          title: 'Lunch & a wander',
          description: 'Browse the little shops, pick up something for dinner, no agenda.',
        },
        {
          time: 'Night',
          start: '18:00',
          end: '23:59',
          icon: 'mugs',
          aside: 'rematch?',
          title: 'Cabin night',
          description: 'Cook together, board games, cocoa, and Biscuit snoring in the middle.',
        },
      ],
    },
    {
      date: '2027-02-14',
      theme: 'Slow morning',
      items: [
        {
          time: 'Morning',
          start: '08:30',
          end: '10:30',
          icon: 'mug',
          title: 'Breakfast in pajamas',
          description: 'No alarms. One last look at the lake, then pack up.',
        },
        {
          time: '11:00 AM',
          start: '11:00',
          end: '11:30',
          icon: 'suitcase',
          aside: "don't forget his bed!",
          title: 'Check out',
          description: 'Keys back, one last photo on the porch.',
        },
        {
          time: 'Midday',
          start: '11:30',
          end: '14:00',
          icon: 'car',
          aside: 'same time next year?',
          title: 'Scenic drive home',
          description: 'Take the long way round the lake and stop wherever looks pretty.',
        },
      ],
    },
  ],

  tips: [
    {
      icon: 'car',
      title: 'Getting there',
      items: [
        'Mountain passes can need **chains or 4WD** in winter. Check road conditions before you leave.',
        'Fill up on gas before the climb; it is pricier up at the lake.',
        'Parking at trailheads fills up early on weekends.',
      ],
    },
    {
      icon: 'pup',
      title: 'Bringing Biscuit',
      items: [
        '**Confirm the cabin is pet-friendly** and ask about any pet fee.',
        'Booties or paw balm against snow and road salt, and a towel by the door.',
        'Pack his bed, bowls, food and a favorite toy so the cabin feels like home.',
      ],
      note: 'best little travel buddy',
    },
  ],

  packingList: [
    'Warm boots',
    'Layers',
    'Gloves',
    'Hat',
    'Sunglasses',
    'Board games',
    'Phone charger',
    "Biscuit's sweater",
    "Biscuit's food & treats",
    'Leash & poop bags',
  ],

  // Captions for photos you add with `yarn memories` / `yarn photos`, keyed by filename.
  memories: {
    // '01-first-trip.webp': { caption: 'where it all started', when: 'June 2023' },
  },
  gallery: {
    // '01-sunset.webp': { caption: 'sunset on the lake', day: '2027-02-12' },
  },

  unlisted: true,
})
