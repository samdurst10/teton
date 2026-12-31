/* Famous hikes in each state, best known first. They lead the list on the trail map and on place pages.
   slug: the trail's address in trail.html. note: what the record can't tell you. link: [address, text] for permits and rules.
   last: only the final stretch is on record, so no round trip or time is shown. Notes were checked in December 2026. */
(() => {
  const BEAR = ['https://www.nps.gov/romo/planyourvisit/timed-entry-permit-system.htm', 'Timed entry at Rocky Mountain National Park'];
  const bear = 'In 2026 you needed a timed entry reservation for Bear Lake Road from May 22 to October 18, between 5 a.m. and 6 p.m. Check the dates before you go.';
  const rocky = 'In 2026 you needed a timed entry reservation to drive into the park from May 22 to October 12, between 9 a.m. and 2 p.m. Check the dates before you go.';
  const MAROON = ['https://www.recreation.gov/permits/4675333', 'Overnight permits'];
  const BRAINARD = ['https://www.recreation.gov/timed-entry/10087515', 'Brainard Lake reservations'];
  const brainard = 'You need a reservation to drive to this trailhead in the summer season.';
  window.HIKES = {
    CO: [
      { slug: 'hanging-lake-trail-garfield-county', note: 'You need to reserve ahead to hike here. The trail was rebuilt and reopened in 2026.', link: ['https://visitglenwood.com/hanginglake/', 'Reserve Hanging Lake'] },
      { slug: 'emerald-lake-larimer-county', note: `Passes Nymph Lake and Dream Lake on the way. ${bear}`, link: BEAR },
      { slug: 'sky-pond-larimer-county', note: `Passes Alberta Falls and The Loch, with a short scramble beside a waterfall near the end. ${bear}`, link: BEAR },
      { slug: 'crater-lake-maroon-bells-pitkin-county', note: 'Starts at Maroon Lake, below the Maroon Bells. In season you need a shuttle or parking reservation to get there, and a permit to camp.', link: MAROON },
      { slug: 'longs-peak-to-the-boulder-field-larimer-county', note: 'The trail ends at the Boulder Field. From there to the top, the Keyhole Route is a climb with sheer drops, not a hike. The whole trip is about 15 miles and takes 10 to 15 hours.', link: ['https://www.nps.gov/romo/planyourvisit/longspeak.htm', 'Longs Peak at the National Park Service'] },
      { slug: 'mount-elbert-north-lake-county', note: 'The highest mountain in Colorado and in the Rockies.' },
      { slug: 'manitou-incline-el-paso-county', note: 'About 2,768 steps, straight up. It’s free, but you need a reservation. You can’t walk back down the steps, so come down Barr Trail.', link: ['https://coloradosprings.gov/manitouincline', 'Reserve the Incline'] },
      { slug: 'barr-trail-to-pikes-peak-el-paso-county', note: 'The long way up Pikes Peak on foot.' },
      { slug: 'four-pass-loop-pitkin-county', note: 'A backpacking trip over four passes above 12,000 feet. You need a permit to camp.', link: MAROON },
      { slug: 'ice-lake-trail-san-juan-county' },
      { slug: 'conundrum-hot-springs-pitkin-county', note: 'You need a permit to stay the night, all year.', link: MAROON },
      { slug: 'mount-bierstadt-trail-clear-creek-county' },
      { slug: 'quandary-peak-summit-county', note: 'In summer you need a parking reservation or a shuttle ticket from Breckenridge.', link: ['https://gobreck.com/go-breck/quandary-peak-hiking-guide/', 'Parking and shuttle'] },
      { slug: 'grays-peak-trail-clear-creek-county' },
      { slug: 'torreys-peak-clear-creek-county', note: 'Many people climb Grays Peak on the same trip.' },
      { slug: 'chasm-lake-larimer-county', note: `The lake below the east face of Longs Peak. ${rocky}`, link: BEAR },
      { slug: 'the-loch-larimer-county', note: bear, link: BEAR },
      { slug: 'mills-lake-larimer-county', note: bear, link: BEAR },
      { slug: 'alberta-falls-larimer-county', note: bear, link: BEAR },
      { slug: 'bear-lake-loop-larimer-county', note: bear, link: BEAR },
      { slug: 'lower-blue-lake-ouray-county', note: 'This goes to the lower lake. Blue Lakes Trail carries on to the upper lakes and the pass.' },
      { slug: 'cathedral-lake-trail-pitkin-county' },
      { slug: 'american-lake-trail-pitkin-county' },
      { slug: 'decalibron-park-county', note: 'Climbs Mount Democrat, Mount Cameron, and Mount Lincoln. The top of Mount Bross is private and closed, so stay on the path around it.' },
      { slug: 'lake-isabelle-boulder-county', note: brainard, link: BRAINARD },
      { slug: 'blue-lake-indian-peaks-boulder-county', note: brainard, link: BRAINARD },
      { slug: 'royal-arch-boulder-county' },
      { slug: 'mount-sanitas-trail-boulder-county' },
      { slug: 'mohawk-lakes-summit-county', note: 'The Forest Service lists this at 3.4 miles one way, a little longer than our map shows.' },
      { slug: 'flattop-mountain-larimer-county', note: bear, link: BEAR },
      { slug: 'gem-lake-larimer-county', note: rocky, link: BEAR },
      { slug: 'ouzel-falls-boulder-county', note: rocky, link: BEAR },
      { slug: 'deer-mountain-larimer-county', note: rocky, link: BEAR },
      { slug: 'lost-lake-hessie-boulder-county' },
      { slug: 'st-marys-glacier-clear-creek-county' },
      { slug: 'booth-falls-eagle-county' },
      { slug: 'bear-creek-falls-telluride-san-miguel-county' },
      { slug: 'devils-head-trail-douglas-county', note: 'Leads to the Devils Head fire lookout.' },
      { slug: 'horsetooth-rock-larimer-county' },
      { slug: 'fish-creek-falls-routt-county' },
      { slug: 'zapata-falls-alamosa-county', note: 'You have to wade up the creek to see the falls.' },
      { slug: 'monument-canyon-trail-mesa-county' },
      { slug: 'seven-bridges-trail-el-paso-county' },
      { slug: 'chicago-basin-la-plata-county', note: 'Most people start from the Needleton stop on the Durango and Silverton train.' },
    ],
    CA: [
      { slug: 'half-dome-trail-mariposa-county', last: true, note: 'This is only the last stretch, starting deep in the park. The full hike from Yosemite Valley is about 14 to 17 miles round trip and takes most people 10 to 12 hours. You need a permit for the cables.' },
      { slug: 'mount-whitney-trail-inyo-county', note: 'The hike to the summit from Whitney Portal is about 22 miles round trip, and you need a permit all year.' },
    ],
  };
})();
