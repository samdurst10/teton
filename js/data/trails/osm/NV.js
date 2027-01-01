/* Nevada trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in NV/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../NV.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.NV = {
counties: ["Clark County","Lincoln County"],
places: [["Valley of Fire State Park"],["Cathedral Gorge State Park"]],
cells: {"-458_145":[-114.492,36.405,-114.444,36.44],"-459_145":[-114.581,36.407,-114.508,36.488],"-458_151":[-114.424,37.804,-114.412,37.837]},
rows: [
["Arrowhead Trail",0.1,0,1,1824,1835,36.4244,-114.492,0,68,[0],0,"--"],
["Balancing Rock Trail",0.11,0,1,2004,2022,36.4299,-114.5145,0,68,[0],0,"--"],
["Charlie's Spring Trail",2.49,165,1,1504,1675,36.4076,-114.444,0,68,[0],0,"--"],
["Eagle Point Trail",0.45,50,1,4983,5061,37.8281,-114.4154,1,68,[1],0,"--"],
["Elephant Rock Loop",1.17,135,1,1739,1855,36.4293,-114.4594,0,68,[0],1,"--"],
["Elephant Rock Trail",0.1,35,1,1779,1834,36.4288,-114.4582,0,68,[0],0,"--"],
["Hawk's Ridge Trail",2.44,224,2,4764,5008,37.8056,-114.4117,1,68,[1],0,"--"],
["Juniper Draw Loop Trail",2.65,86,1,4832,4922,37.8231,-114.4134,1,68,[1],0,"--"],
["Miller Point Trail",0.26,126,1,4857,4989,37.8263,-114.4127,1,68,[1],0,"--"],
["Natural Arches Trail",1.4,94,1,1674,1784,36.4261,-114.4704,0,68,[0],0,"--"],
["Nature Loop Trail",0.37,-1,1,4829,4846,37.8214,-114.4167,1,68,[1],2,"--"],
["Old Arrowhead Road",3.25,525,2,1958,2486,36.4215,-114.5101,0,68,[0],0,"--"],
["Old Arrowhead Road",1.62,117,1,1673,1797,36.4274,-114.4661,0,68,[0],0,"--",2,0,0],
["Petrified Logs Loop Trail",0.23,13,1,2204,2237,36.4227,-114.5412,0,68,[0],1,"--"],
["Petroglyph Canyon Trail",0.37,33,1,2037,2095,36.4379,-114.5123,0,68,[0],0,"--"],
["Pinnacles Loop",4.63,420,3,2229,2660,36.4244,-114.5511,0,68,[0],0,"--"],
["Prospect Trail",3.9,461,3,1936,2366,36.4818,-114.5347,0,68,[0],0,"--"],
["Rainbow Vista Trail",0.68,-1,1,2039,2141,36.4466,-114.5083,0,68,[0],2,"--"],
["White Domes - 7 Wonders - Interlink Trail",0.27,86,1,1994,2091,36.4876,-114.5332,0,68,[0],0,"--"],
["White Domes Trail",0.66,68,1,1937,2013,36.4818,-114.5347,0,68,[0],0,"--"],
["White Domes Trail / Prospect Trail",0.42,153,1,1900,2075,36.4818,-114.5347,0,68,[0],0,"--"]
] };
