/* New Hampshire trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in NH/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../NH.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.NH = {
counties: ["Carroll County","Grafton County"],
places: [["Cathedral Ledge State Park"],["White Mountain National Forest"],["Franconia Notch State Park"],["Echo Lake State Park"]],
cells: {"-285_176":[-71.176,44.047,-71.161,44.075],"-287_176":[-71.682,44.098,-71.679,44.119]},
rows: [
["Blue / Red Trail",0.2,5,1,538,546,44.0578,-71.1635,0,68,[0],0,"--"],
["Bryce Path (Yellow)",0.91,634,2,484,1128,44.0558,-71.1615,0,68,[0],0,"--"],
["Bryce Path Link (Yellow)",0.33,35,1,532,568,44.0624,-71.1621,0,68,[0],0,"--"],
["Diana's Bath Trail",0.55,47,1,539,597,44.0746,-71.1641,0,68,[1],0,"--"],
["Echo Lake Trails",0.85,73,1,505,602,44.0556,-71.163,0,68,[0],0,"--"],
["Franconia Notch Bike Path",1.63,226,1,1336,1544,44.0979,-71.6816,1,68,[2],0,"--"],
["Half Day Trail",0.76,553,2,546,1119,44.0677,-71.1665,0,68,[1,0],0,"--"],
["Perimeter Trail",1.24,46,1,493,541,44.0473,-71.1609,0,68,[0,3],0,"--"],
["Red Trail",0.1,5,1,546,552,44.0607,-71.1642,0,68,[0],0,"--"],
["White Horse Ledge Trail (Yellow)",1.75,-1,2,564,1432,44.0519,-71.1754,0,68,[0],2,"--"],
["Yellow Trail",0.54,-1,1,534,953,44.0632,-71.1634,0,68,[0],2,"--"]
] };
