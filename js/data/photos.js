/*
 * One photo per state, filling the whole state banner with the state name over it.
 *
 * To add one:
 *   1. Save the image in the images/states/ folder, named by state code (images/states/ca.jpg).
 *      Landscape, ideally 2400px wide or more. Optional focus: 'center 60%' moves which strip shows.
 *   2. Add a line below with the file name and a credit.
 *
 * States without a line keep the mountains banner, so you can fill these in over time.
 */
const PHOTOS = {
  AZ: { file: 'images/states/az.jpg', focus: 'center 30%', credit: 'Grand Canyon National Park, Arizona' },
  WY: { file: 'images/states/wy.jpg', focus: 'center 30%', credit: 'Grand Teton National Park, Wyoming' },
  MT: { file: 'images/states/mt.jpg', focus: 'center 30%', credit: 'Glacier National Park, Wyoming' },
  OH: { file: 'images/states/oh2.jpg', focus: 'center 80%', credit: 'Hocking Hills State Park, Ohio' },
  IN: { file: 'images/states/in.jpg', focus: 'center 30%', credit: 'Indiana Dunes National Park, Indiana' },
  MI: { file: 'images/states/mi2.webp', focus: 'center 30%', credit: 'Pictured Rocks National Lakeshore, Michigan' },
  IL: { file: 'images/states/il.jpg', focus: 'center 30%', credit: 'Garden of the Gods Recreation Area, Illinois' },
  WI: { file: 'images/states/wi.jpg', focus: 'center 30%', credit: 'Devils Lake, Wisconsin' },
  MN: { file: 'images/states/mn.webp', focus: 'center 30%', credit: 'Beaver Bay, Minnesota' },
  TX: { file: 'images/states/tx.jpg', focus: 'center 70%', credit: 'Palo Duro Canyon, Texas' },
  IA: { file: 'images/states/ia.jpg', focus: 'center 30%', credit: 'Loess Hills National Scenic Byway, Iowa' },
  GA: { file: 'images/states/ga.jpg', focus: 'center 30%', credit: 'Loess Hills National Scenic Byway, Iowa' },
  CO: { file: 'images/states/co.jpg', focus: 'center 60%', credit: 'Pikes Peak, Colorado' },
  // CA: { file: 'images/states/ca.jpg', credit: 'Yosemite Valley. Photo: NPS / Jane Doe (public domain)' },
};