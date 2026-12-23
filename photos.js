/*
 * One photo per state, filling the whole state banner with the state name over it.
 *
 * To add one:
 *   1. Save the image in the images/ folder, named by state code (images/ca.jpg).
 *      Landscape, ideally 2400px wide or more. Optional focus: 'center 60%' moves which strip shows.
 *   2. Add a line below with the file name and a credit.
 *
 * States without a line keep the mountains banner, so you can fill these in over time.
 */
const PHOTOS = {
  AZ: { file: 'images/az.jpg', focus: 'center 30%', credit: 'Grand Canyon National Park, Arizona' },
  WY: { file: 'images/wy.jpg', focus: 'center 30%', credit: 'Grand Teton National Park, Wyoming' },
  MT: { file: 'images/mt.jpg', focus: 'center 30%', credit: 'Glacier National Park, Wyoming' },
  OH: { file: 'images/oh2.jpg', focus: 'center 80%', credit: 'Hocking Hills State Park, Ohio' },
  IN: { file: 'images/in.jpg', focus: 'center 30%', credit: 'Indiana Dunes National Park, Indiana' },
  MI: { file: 'images/mi2.webp', focus: 'center 30%', credit: 'Pictured Rocks National Lakeshore, Michigan' },
  IL: { file: 'images/il.jpg', focus: 'center 30%', credit: 'Garden of the Gods Recreation Area, Illinois' },
  WI: { file: 'images/wi.jpg', focus: 'center 30%', credit: 'Devils Lake, Wisconsin' },
  MN: { file: 'images/mn.webp', focus: 'center 30%', credit: 'Beaver Bay, Minnesota' },
  TX: { file: 'images/tx.jpg', focus: 'center 70%', credit: 'Palo Duro Canyon, Texas' },
  IA: { file: 'images/ia.jpg', focus: 'center 30%', credit: 'Loess Hills National Scenic Byway, Iowa' },
  GA: { file: 'images/ga.jpg', focus: 'center 30%', credit: 'Loess Hills National Scenic Byway, Iowa' },
  CO: { file: 'images/co.jpg', focus: 'center 60%', credit: 'Pikes Peak, Colorado' },
  // CA: { file: 'images/ca.jpg', credit: 'Yosemite Valley. Photo: NPS / Jane Doe (public domain)' },
};