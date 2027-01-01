/* Connecticut trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in CT/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../CT.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.CT = {
counties: ["Capitol Planning Region"],
places: [["Metropolitan District Commission","metropolitan-district-commission-capitol-planning-region"],["Hungerford Park","hungerford-park-capitol-planning-region"],["Talcott Channel Flood Control Site"]],
cells: {"-292_167":[-72.797,41.779,-72.78,41.788],"-292_166":[-72.786,41.642,-72.78,41.645]},
rows: [
["Birthday Trail",0.47,112,1,442,572,41.7852,-72.7814,0,68,[0],0,"--"],
["Metacomet B Line",0.12,38,1,610,658,41.7863,-72.7935,0,68,[0],0,"--"],
["Orange - Maple Lane Trail",0.11,18,1,136,160,41.6441,-72.7831,0,68,[1],0,"--"],
["Sideways Trail",0.38,31,1,672,710,41.7795,-72.7966,0,68,[0],0,"--"],
["Steven Sauter Rock Trail",0.6,85,1,442,533,41.7857,-72.7817,0,68,[0,2],0,"--"],
["Weha Duro Trail",0.67,92,1,490,591,41.7808,-72.7875,0,68,[0],0,"--"],
["White - Middle Lane Trail",0.13,20,1,117,140,41.6439,-72.782,0,68,[1],0,"--"],
["Yellow - Hungerford Loop",0.89,38,1,109,165,41.6438,-72.7855,0,68,[1],1,"--"]
] };
