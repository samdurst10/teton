/* Maryland trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in MD/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../MD.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.MD = {
counties: ["Frederick County","Baltimore County","Washington County","Howard County","Baltimore city","Harford County"],
places: [["Patapsco Valley State Park"],["Catonsville Park","catonsville-park-baltimore-county"],["C&O Canal National Historical Park"],["Leakin Park","leakin-park-baltimore-city"],["Rocks State Park"],["Local Open Space","local-open-space-baltimore-county"],["Benjamin Banneker","benjamin-banneker-baltimore-county"]],
cells: {"-310_157":[-77.406,39.252,-77.373,39.285],"-308_157":[-76.833,39.268,-76.748,39.322],"-308_156":[-76.766,39.24,-76.752,39.249],"-311_157":[-77.757,39.323,-77.681,39.354],"-307_157":[-76.706,39.298,-76.697,39.306],"-306_158":[-76.427,39.635,-76.411,39.693]},
rows: [
["A.M. Thomas Trail",0.2,-1,1,977,1262,39.2619,-77.3942,0,68,[],2,"--"],
["Alberton Road / Thru Trail (White)",1.31,30,1,198,235,39.3171,-76.8158,1,68,[0],0,"--"],
["Backside of Daniels Trail",0.29,126,1,229,380,39.3182,-76.8275,1,68,[0],0,"--"],
["Bloede Dam Trail",1.37,186,1,90,266,39.2495,-76.7649,1,68,[0],0,"--"],
["Catonsville Park Nature Trail",0.64,-1,1,469,507,39.2794,-76.7525,1,68,[1],2,"--"],
["Chesapeake and Ohio Canal Trail",6.07,-1,1,242,298,39.3292,-77.6814,2,68,[2],2,"--"],
["Daniels Laurel Trail",1.88,266,2,206,426,39.3103,-76.7937,3,68,[0],0,"--"],
["Daniels Singletrack",0.73,157,1,257,410,39.3129,-76.8307,3,68,[0],0,"--"],
["Daniels Singletrack (Backside of Daniels)",0.25,84,1,380,473,39.3155,-76.8253,3,68,[0],0,"--"],
["Daniels Singletrack (Switchplate)",0.54,232,1,234,471,39.3127,-76.8149,3,68,[0],0,"--"],
["Garrett's Pass Trail",1,258,1,67,320,39.2427,-76.7518,1,68,[0],0,"--"],
["Hunting Ridge Trail",0.32,91,1,205,300,39.3015,-76.7009,4,68,[3],0,"--"],
["Kilgore Falls Trail",0.34,32,1,413,464,39.6927,-76.4268,5,68,[4],0,"--"],
["Mill Race Trail",1.39,17,1,168,191,39.2778,-76.7875,1,68,[0],0,"--"],
["Mountain Loop Trail",2.6,-1,2,514,1001,39.2659,-77.3903,0,68,[],2,"--"],
["Northern Peaks Trail",4.6,-1,2,514,1053,39.2761,-77.3988,0,68,[],2,"--"],
["Old Franklintown Loop Trail",0.96,-1,1,202,353,39.3049,-76.7021,4,68,[3],2,"--"],
["Out of Range Trail",0.92,105,1,208,306,39.3103,-76.7937,3,68,[0],0,"--"],
["Pickall Trail",1.46,-1,1,186,234,39.2991,-76.7829,1,68,[0],2,"--"],
["Rapids Trail",0.2,0,1,280,290,39.6381,-76.4124,5,68,[4],0,"--"],
["Saddleback Horse Trail",6.05,-1,2,484,832,39.2756,-77.3985,0,68,[],2,"--"],
["The Monadnock Trail",0.36,190,1,1053,1267,39.2655,-77.3924,0,68,[],0,"--"],
["The Sunrise Trail",0.29,272,1,948,1232,39.2606,-77.39,0,68,[],0,"--"],
["Thru Trail (White)",1.26,238,1,209,449,39.3171,-76.8158,1,68,[0],0,"--"],
["Trolley Line #9 Trail",1.51,260,1,128,396,39.2681,-76.7935,1,68,[5,6],0,"--"]
] };
