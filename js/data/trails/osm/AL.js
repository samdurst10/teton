/* Alabama trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in AL/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../AL.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.AL = {
counties: ["Madison County","DeKalb County","Cleburne County"],
places: [["Burritt Museum","burritt-museum-madison-county"],["Little River Canyon National Preserve"],["Cheaha State Park"],["Monte Sano State Park"]],
cells: {"-347_138":[-86.541,34.713,-86.515,34.744],"-343_137":[-85.6,34.46,-85.585,34.475],"-344_133":[-85.812,33.486,-85.809,33.487]},
rows: [
["Discovery North Trail",0.21,107,1,1336,1456,34.7188,-86.5359,0,68,[0],0,"--"],
["Eastern View Trail",0.58,279,1,1043,1335,34.7178,-86.5335,0,68,[0],0,"--"],
["Exit 3 Trail",0.46,86,1,1345,1456,34.4743,-85.5962,1,68,[1],0,"--"],
["Exit 5 Trail",0.43,166,1,1256,1425,34.4635,-85.585,1,68,[1],0,"--"],
["Footpath between Upper Campground and Tower Trail",0.24,156,1,2231,2402,33.4865,-85.8121,2,68,[2],0,"--"],
["Knob Trail",0.46,144,1,1295,1466,34.4677,-85.5932,1,68,[1],0,"--"],
["Monte Sano Trails",0.16,0,1,1603,1612,34.7442,-86.5175,0,68,[3],0,"--"],
["Oak Tree Trail",0.12,88,1,1467,1579,34.7191,-86.5385,0,68,[0],0,"--"],
["Old Quarry Trail",0.22,14,1,1524,1546,34.7152,-86.5381,0,68,[0],0,"--"],
["Rock Bluff Trail",0.92,45,1,1423,1477,34.7172,-86.5378,0,68,[0],1,"--"],
["Viduta Pike Trail",0.41,104,1,1295,1413,34.7128,-86.5365,0,68,[0],0,"--"]
] };
