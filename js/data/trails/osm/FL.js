/* Florida trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in FL/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../FL.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.FL = {
counties: ["Hillsborough County","Sarasota County","Alachua County","Orange County"],
places: [["Hillsborough River State Park"],["Myakka River State Park"],["Paynes Prairie Preserve State Park"],["San Felasco Park","san-felasco-park-alachua-county"],["Wekiwa Springs State Park"]],
cells: {"-329_112":[-82.253,28.143,-82.227,28.153],"-330_108":[-82.303,27.243,-82.24,27.251],"-330_118":[-82.395,29.547,-82.258,29.717],"-326_114":[-81.496,28.71,-81.46,28.763],"-326_115":[-81.504,28.722,-81.493,28.753],"-330_109":[-82.283,27.209,-82.194,27.259]},
rows: [
["Baynard Trail",0.94,-1,1,36,45,28.1527,-82.2307,0,68,[0],2,"--"],
["Bee Island Crosstrail Trail",1.8,13,1,24,38,27.2499,-82.265,1,68,[1],0,"--"],
["Cone's Dike Trail",3.98,35,1,58,96,29.5782,-82.2585,2,68,[2],0,"--"],
["Cypress Overlook Trail",0.17,0,1,174,180,29.7138,-82.3918,2,68,[3],0,"--"],
["Cypress Trail",0.1,1,1,175,177,29.7141,-82.3906,2,68,[3],0,"--"],
["East-West Connector Trail",1.07,-1,1,23,41,28.7293,-81.4717,3,68,[4],2,"--"],
["Flatwoods Trail South",0.45,0,1,174,182,29.712,-82.3942,2,68,[3],0,"--"],
["Hardwood Hammock Trail",0.19,0,1,179,181,29.7123,-82.3919,2,68,[3],0,"--"],
["Main and Volksmarch Trail",3.34,-1,1,21,96,28.7223,-81.4925,3,68,[4],2,"--"],
["Main Hiking / Bicycle Trail",2.58,29,1,35,75,28.7534,-81.4985,3,68,[4],0,"--"],
["Main Hiking Trail",3.31,4,1,22,37,28.7407,-81.4718,3,68,[4],0,"--"],
["Main Hiking Trail - Tramway",1.3,0,1,19,28,28.7219,-81.4717,3,68,[4],0,"--"],
["Mill Creek Loop",0.99,0,1,30,37,28.7418,-81.4795,3,68,[4],0,"--"],
["Myakka Hiking Trail",13.12,12,1,21,35,27.258,-82.2742,1,68,[1],0,"--"],
["North-South Trail",0.28,0,1,174,181,29.7131,-82.3918,2,68,[3],0,"--"],
["Pond Trail",0.25,0,1,174,181,29.7138,-82.3918,2,68,[3],0,"--"],
["River Rapids Nature Trail",0.65,-1,1,36,47,28.1505,-82.2277,0,68,[0],2,"--"],
["Seminole Trail",3.18,0,1,34,45,28.1494,-82.2348,0,68,[0],0,"--"],
["South Loop",0.22,0,1,179,181,29.712,-82.394,2,68,[3],1,"--"],
["Volksmarch / East-West Connector / Bicycle Trail",0.38,9,1,47,58,28.7255,-81.488,3,68,[4],0,"--"],
["Volksmarch and East-West Connector Trail",0.29,4,1,38,47,28.7238,-81.4843,3,68,[4],0,"--"],
["Volksmarch Trail",0.97,23,1,27,46,28.7184,-81.4748,3,68,[4],0,"--"],
["Wet-to-Dry Trail",0.26,24,1,16,44,28.7126,-81.4601,3,68,[4],0,"--"],
["White Trail",0.1,0,1,21,21,27.2593,-82.275,1,68,[1],0,"--"],
["William S Boylston Nature Trail",0.87,0,1,14,16,27.2464,-82.3026,1,68,[1],1,"--"]
] };
