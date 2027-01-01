/* Louisiana trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in LA/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../LA.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.LA = {
counties: ["Evangeline Parish","St. Tammany Parish","Washington Parish","West Feliciana Parish"],
places: [["Chicot State Park"],["Fontainebleau State Park"],["Bogue Chitto State Park"],["Tunica Hills Wildlife Management Area"]],
cells: {"-370_123":[-92.303,30.763,-92.255,30.84],"-361_121":[-90.043,30.333,-90.012,30.337],"-361_123":[-90.161,30.754,-90.14,30.78],"-367_123":[-91.514,30.915,-91.5,30.935]},
rows: [
["Backbone Ridge Trail",1.13,92,1,49,124,30.805,-92.2977,0,68,[0],0,"--"],
["Baldcypress Trail",0.19,-1,1,47,77,30.8043,-92.2889,0,68,[0],2,"--"],
["Cane Bayou Trail",1.71,-1,1,21,68,30.3348,-90.0349,1,68,[1],2,"--"],
["Cortez Coaster Trail",1.16,59,1,152,221,30.7605,-90.1487,2,68,[2],0,"--"],
["East Landing to South Landing Trail",4.85,-1,1,38,85,30.8071,-92.2626,0,68,[0],2,"--"],
["East Landing to South Landing Trail",2.72,-1,1,48,83,30.7625,-92.281,0,68,[0],2,"--",2,0,0],
["Gator Bait Trail",1.27,23,1,169,212,30.7592,-90.1493,2,68,[2],1,"--"],
["Ghost Train Trail",2.4,76,1,152,230,30.7592,-90.1493,2,68,[2],0,"--"],
["Gorge Extension to Meeting Room Trail",0.66,65,1,117,196,30.7606,-90.1434,2,68,[2],0,"--"],
["Gorge Trail",4.57,139,1,112,219,30.7796,-90.1457,2,68,[2],1,"--"],
["Mega Zeph Trail",0.25,13,1,163,190,30.7557,-90.1435,2,68,[2],0,"--"],
["North to East Landing Trail",3.08,-1,1,41,84,30.8397,-92.2785,0,68,[0],2,"--"],
["Pawpaw Loop Trail",0.84,-1,1,51,76,30.8013,-92.2906,0,68,[0],2,"--"],
["Rotor Trail",1.14,69,1,157,220,30.7686,-90.1563,2,68,[2],0,"--"],
["South to North Landing Trail",3.96,-1,1,44,88,30.8093,-92.2844,0,68,[0],2,"--"],
["Sugar Mill Nature Trail",0.84,41,1,32,71,30.3359,-90.0431,1,68,[1],0,"--"],
["Tunica Hills Trail A",4.15,253,1,92,303,30.9344,-91.5078,3,68,[3],1,"--"],
["Upland Campground Connector",0.16,22,1,172,206,30.766,-90.1514,2,68,[2],0,"--"],
["Walker Branch Trail",0.89,-1,1,43,115,30.8016,-92.2954,0,68,[0],2,"--"],
["Wetland Trail",0.62,50,1,53,109,30.8026,-92.2957,0,68,[0],0,"--"],
["Zydeco Scream Trail",1.87,44,1,155,208,30.7613,-90.1455,2,68,[2],1,"--"]
] };
