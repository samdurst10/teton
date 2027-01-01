/* Ohio trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in OH/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../OH.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.OH = {
counties: ["Delaware County","Hocking County","Franklin County","Greene County"],
places: [["Highbanks Metropark","highbanks-metropark-delaware-county"],["Hocking State Forest"],["Hocking Hills State Park"],["Worthington Hills Park","worthington-hills-park-franklin-county"],["John Bryan State Park"]],
cells: {"-333_160":[-83.044,40.123,-83.019,40.157],"-331_157":[-82.605,39.418,-82.525,39.481],"-336_159":[-83.868,39.789,-83.86,39.793]},
rows: [
["Big Meadows Path",0.1,-1,1,769,785,40.1512,-83.0384,0,68,[0],2,"--"],
["Big Meadows Path (1 mi)",0.9,21,1,768,798,40.1549,-83.0392,0,68,[0],1,"--"],
["Buckeye / Bridle Trail",2.04,349,2,891,1088,39.4385,-82.5392,1,68,[1],0,"--"],
["Buckeye Bypass Trail",0.16,5,1,886,920,39.4387,-82.5363,1,68,[2],0,"--"],
["Cedar Falls Trail",0.3,-1,1,754,837,39.4183,-82.5262,1,68,[2],2,"--"],
["Coyote Run Trail (3.5 mi)",2.24,-1,1,865,946,40.1564,-83.0236,0,68,[0],2,"--"],
["Dripping Rock Trail (2.5 mi)",2.4,149,2,781,935,40.1516,-83.0259,0,68,[0],0,"--"],
["Multi-Use Trail (2.25 mi)",1.76,150,1,791,949,40.1547,-83.0398,0,68,[0],0,"--"],
["Olentangy Trail",0.14,1,1,757,764,40.1233,-83.0345,2,68,[3],0,"--"],
["Orange Trail",5.58,-1,2,748,1131,39.4814,-82.6053,1,68,[1],2,"--",2,0,0],
["Overlook Trail (2.3 mi)",1.43,-1,1,828,926,40.1396,-83.0312,0,68,[0],2,"--"],
["Powerline Trail",3.46,25,1,1000,1048,39.7932,-83.8618,3,68,[4],0,"--"],
["Turquoise Trail",1.95,-1,1,917,1110,39.4576,-82.5731,1,68,[1],2,"--"],
["Wetland Spur Trail (0.4 mi)",0.36,0,1,909,926,40.1385,-83.0243,0,68,[0],0,"--"],
["White Trail",0.88,-1,1,953,1102,39.461,-82.5719,1,68,[1],2,"--"]
] };
