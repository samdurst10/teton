/* Montana trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in MT/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../MT.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.MT = {
counties: ["Jefferson County","Dawson County","Missoula County"],
places: [["Lewis and Clark Caverns State Park"],["Makoshika State Park"],["Limespur Fishing Access Site"],["Greenough Park","greenough-park-missoula-county"]],
cells: {"-448_183":[-111.878,45.823,-111.847,45.845],"-419_188":[-104.713,47.051,-104.672,47.092],"-456_187":[-113.984,46.859,-113.975,46.879],"-457_187":[-114.002,46.861,-113.931,46.87]},
rows: [
["Campground Trail",0.11,0,1,4276,4284,45.8229,-111.8516,0,68,[0],0,"--"],
["Cap Rock Trail",0.23,94,1,2455,2559,47.0536,-104.6825,1,68,[1],0,"--"],
["Cave Gulch Trail",1.94,1102,2,4278,5280,45.8241,-111.8569,0,68,[0],0,"--"],
["Caverns Entry Trail",0.66,285,1,5323,5617,45.8385,-111.8678,0,68,[0],0,"--"],
["Caverns Exit Trail",0.49,57,1,5300,5385,45.8383,-111.8674,0,68,[0],0,"--"],
["Connector Trail",0.15,79,1,4577,4687,45.8285,-111.8697,0,68,[0,2],0,"--"],
["DanMor Gypsum Mine Trail",0.48,328,1,4400,4715,45.8256,-111.8709,0,68,[2],0,"--"],
["Diane Gabriel Trail",0.61,106,1,2140,2273,47.0765,-104.6955,1,68,[1],0,"--"],
["East Side Trail",4,1378,4,4300,5307,45.8231,-111.85,0,68,[0],0,"--"],
["Greenough Park Shared Use Path",0.67,15,1,3232,3276,46.8728,-113.9835,2,68,[3],0,"--"],
["Greer Gulch Loop Trail",1.18,496,2,4891,5402,45.8431,-111.8559,0,68,[0],0,"--"],
["Kim Williams Trail",3.75,86,1,3191,3252,46.8702,-114.0023,2,68,[],0,"--"],
["Kinney Coulee Trail",0.1,70,1,2552,2645,47.0506,-104.6721,1,68,[1],0,"--"],
["Makoshika Gateway Trail",1.15,63,1,2083,2151,47.0917,-104.713,1,68,[1],0,"--"],
["Middle View Trail",1.39,564,2,4725,5304,45.8299,-111.8655,0,68,[0],0,"--"],
["Trail to the M Trail",0.81,600,2,3246,3865,46.8621,-113.9801,2,68,[],0,"--"]
] };
