/* New Jersey trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in NJ/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../NJ.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.NJ = {
counties: ["Bergen County","Warren County"],
places: [["Palisades Park","palisades-park-bergen-county"],["Worthington State Forest"],["Overpeck County Park","overpeck-county-park-bergen-county"],["East Hill Park","east-hill-park-bergen-county"],["Delaware Water Gap National Recreation Area"],["Camp Alpine","camp-alpine-bergen-county"]],
cells: {"-296_163":[-73.935,40.955,-73.905,40.998],"-301_163":[-75.126,40.968,-75.108,40.978],"-296_164":[-73.922,40.993,-73.917,41.004]},
rows: [
["Anderson Trail",0.29,77,1,168,255,40.9765,-73.9343,0,68,[0],0,"--"],
["Big Tony Trail",0.35,23,1,506,534,40.9678,-73.9259,0,68,[0],0,"--"],
["Blue Blaze Trail",0.17,30,1,469,505,40.9757,-75.1233,1,68,[1],0,"--"],
["Green Blaze Trail",0.77,52,1,477,535,40.9674,-73.9286,0,68,[2],0,"--"],
["Hang Em High Trail",0.26,77,1,404,490,40.9773,-73.9265,0,68,[0],0,"--"],
["Long Path / Trail A",0.29,5,1,502,521,40.9885,-73.9082,0,68,[0],0,"--"],
["Long Path / Trail E",0.43,35,1,481,516,40.997,-73.9048,0,68,[0],0,"--"],
["Long Path / Trail F",0.17,14,1,487,533,40.9902,-73.9063,0,68,[0],0,"--"],
["Mount Tammany Trail",1.29,-1,2,324,1457,40.968,-75.1129,1,68,[1],2,"--"],
["Orange Blaze Trail",2.42,-1,1,166,301,40.9952,-73.9248,0,68,[0,3],2,"--"],
["Orange hill bypass",0.14,5,1,241,258,40.9878,-73.9277,0,68,[3],0,"--"],
["Orange Trail",0.11,0,1,259,273,40.9774,-73.9311,0,68,[0],0,"--",3,0,0],
["Pahaquarry Trail",1.52,991,3,505,1511,40.977,-75.1207,1,68,[4,1],0,"--"],
["Pet Sematary Trail",0.3,52,1,471,529,40.9755,-73.9215,0,68,[0],0,"--"],
["Ravine Trail",0.36,184,1,198,392,40.9771,-73.9329,0,68,[0],0,"--"],
["Sidewinder Trail",0.75,353,1,173,535,40.9745,-73.9348,0,68,[0],0,"--"],
["Trail A",0.27,22,1,484,518,40.985,-73.9087,0,68,[0],0,"--"],
["Trail B",0.53,34,1,484,530,40.9863,-73.9093,0,68,[0],0,"--"],
["Trail C",0.67,93,1,412,518,40.9941,-73.9075,0,68,[0],0,"--"],
["Trail D",0.29,96,1,356,477,40.9977,-73.9072,0,68,[0],0,"--"],
["Trail E",0.29,36,1,434,484,40.9938,-73.9074,0,68,[0],0,"--"],
["Unblazed - Zeds Trail",0.89,24,1,511,539,40.9633,-73.927,0,68,[2],0,"--"],
["Upper Trail",0.76,62,1,15,99,40.9651,-73.9114,0,68,[0],0,"--"],
["White Trail",1.48,336,1,121,460,41.0027,-73.9222,0,68,[5],0,"--",4,0,0],
["Wild Turkey Trail",1.02,334,1,179,524,40.9734,-73.9349,0,68,[2,0],0,"--"],
["Yellow Scout Trail",1.53,279,1,249,542,40.9739,-73.9328,0,68,[0],0,"--"]
] };
