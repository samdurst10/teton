/* New York trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in NY/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../NY.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.NY = {
counties: ["Orange County","Rockland County","Tompkins County","Wyoming County","Livingston County","Niagara County","Ulster County"],
places: [["Bear Mountain State Park"],["Harriman State Park"],["Buttermilk Falls State Park"],["Robert H. Treman State Park"],["Letchworth State Park"],["Mount Morris Reservoir"],["Two Rivers Reservoir"],["Whirlpool State Park"],["Minnewaska State Park Preserve"]],
cells: {"-297_165":[-74.05,41.281,-73.987,41.312],"-296_165":[-74.005,41.271,-73.964,41.32],"-307_169":[-76.612,42.394,-76.511,42.422],"-312_170":[-77.995,42.594,-77.94,42.683],"-313_170":[-78.05,42.57,-78.03,42.586],"-317_172":[-79.06,43.124,-79.059,43.125],"-298_166":[-74.28,41.697,-74.279,41.7]},
rows: [
["AT Shortcut",0.14,98,1,1175,1290,41.3121,-74.0092,0,68,[0],0,"--"],
["Bockberg Trail",1.55,302,2,672,952,41.2807,-73.9949,1,68,[0,1],0,"--"],
["Campground Trail",1.03,397,1,491,893,42.421,-76.5147,2,68,[2],0,"--"],
["Cranberry Mine Trail",0.55,193,1,586,798,41.301,-74.0411,0,68,[1],0,"--"],
["Doodletown Bridle Path",2.49,-1,1,198,465,41.298,-73.9897,1,68,[0],2,"--"],
["Doodletown Bridle Path",0.36,106,1,597,712,41.303,-74.0122,1,68,[0],0,"--",2,0,0],
["Doodletown Road",0.77,-1,1,76,517,41.2993,-74.0041,1,68,[0],2,"--"],
["Dunderberg Spiral Railway Trail",0.9,80,1,608,692,41.2817,-73.976,1,68,[0],0,"--"],
["Finger Lakes / North Country Trail",6.48,-1,2,430,1141,42.3957,-76.5332,2,68,[3],2,"--"],
["Gardeau Trail",0.69,356,1,634,998,42.6383,-77.9782,3,68,[4,5,6],0,"--",2,0,0],
["Hessian Lake Loop",1.11,29,1,155,195,41.313,-73.9913,1,68,[0],0,"--"],
["Horn Hill Loop",0.85,78,1,547,628,41.2917,-74.0241,1,68,[1],0,"--"],
["Jones Trail",1.02,372,1,416,812,41.2752,-73.9835,1,68,[0],0,"--"],
["Letchworth Finger Lakes Trail",11.64,-1,2,814,1082,42.5942,-77.9907,4,68,[4],2,"--"],
["Letchworth Finger Lakes Trail",3.09,-1,1,1069,1332,42.5849,-78.0304,4,68,[4],2,"--",2,0,0],
["Old Blue Dot Trail",0.61,239,1,548,808,41.2705,-73.9993,1,68,[0],0,"--"],
["Rochester Branch",0.14,15,1,1107,1135,42.5704,-78.0453,3,68,[4],0,"--"],
["Timp-Torne Trail",0.82,145,1,1100,1256,41.2956,-74.0172,1,68,[0,1],0,"--",2,0,0],
["Whirlpool Rapids Trail (#5)",0.14,119,1,386,549,43.1252,-79.059,5,68,[7],0,"--"],
["Wolfjaw Connector",0.22,21,1,1846,1884,41.6973,-74.2789,6,68,[8],0,"--"],
["Zoo Trail",0.17,11,1,145,162,41.319,-73.9894,0,68,[0],0,"--"]
] };
