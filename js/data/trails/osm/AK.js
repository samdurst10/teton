/* Alaska trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in AK/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../AK.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.AK = {
counties: ["Kenai Peninsula Borough","Anchorage Municipality","Matanuska-Susitna Borough"],
places: [["Alaska General State Land"],["Mirror Lake/Edmonds Lake Park","mirror-lake-edmonds-lake-park-anchorage-municipality"],["Alaskan Railroad Trail & Open Space","alaskan-railroad-trail-open-space-matanuska-susitna-borough"]],
cells: {"-598_240":[-149.474,60.089,-149.445,60.119],"-598_245":[-149.417,61.426,-149.39,61.436],"-597_246":[-149.114,61.599,-148.966,61.623],"-596_246":[-149,61.596,-148.884,61.615]},
rows: [
["Bear Mountain Trail",1.61,2531,4,192,2763,60.1037,-149.4453,0,68,[0],0,"--",2,0,0],
["Bee-Line",0.35,109,1,379,494,61.4341,-149.3979,1,68,[1],0,"--"],
["Bog Trail",0.68,45,1,351,411,61.4304,-149.4035,1,68,[1],0,"--"],
["Deep Purple Trail",0.44,49,1,415,470,61.4277,-149.4038,1,68,[1],0,"--"],
["Edmonds Lake 5k Trail",0.63,116,1,373,496,61.4344,-149.3969,1,68,[1],0,"--"],
["Edmonds Lake 7.5k Trail",0.83,115,1,342,471,61.4298,-149.3904,1,68,[1],0,"--"],
["El Jefe Trail",0.2,64,1,379,453,61.4342,-149.3981,1,68,[1],0,"--"],
["Far Corner Trail",0.5,33,1,307,354,61.4345,-149.4095,1,68,[1],0,"--"],
["Fayway Trail",0.32,22,1,317,350,61.4344,-149.416,1,68,[1],0,"--"],
["Ferngully Trail",0.23,0,1,423,438,61.4279,-149.4008,1,68,[1],1,"--"],
["Four Seasons Loop",0.59,29,1,362,402,61.4296,-149.4105,1,68,[1],1,"--"],
["Hot Tamale Trail",0.9,124,1,371,477,61.4303,-149.397,1,68,[1],0,"--"],
["Inner 3K Loop",0.22,0,1,363,380,61.4325,-149.4134,1,68,[1],0,"--"],
["Kendall Klimb Trail",0.19,47,1,400,459,61.433,-149.4003,1,68,[1],0,"--"],
["Lazy G Trail",0.22,56,1,395,460,61.4332,-149.3999,1,68,[1],0,"--"],
["Lazy Mountain Trail",2.07,3000,4,670,3688,61.6109,-149.0156,2,68,[0],0,"--"],
["Maeve's Maze Trail",0.19,20,1,431,471,61.428,-149.3979,1,68,[1],0,"--"],
["Matanuska Peak Trail",5.22,5595,4,644,6022,61.5995,-148.9922,2,68,[0],0,"--"],
["McRoberts Creek Trail",2.33,1810,4,526,2361,61.5994,-149,2,68,[0],0,"--"],
["Mount Marathon Trail",1.63,2727,4,147,2942,60.1084,-149.4454,0,68,[0],0,"--"],
["North Face Trail",0.23,30,1,338,382,61.4335,-149.4098,1,68,[1],0,"--"],
["Raven's Ridge Trail",0.72,87,1,375,470,61.4297,-149.3975,1,68,[1],0,"--"],
["Return to Sender Trail",0.33,42,1,374,421,61.4344,-149.3969,1,68,[1],0,"--"],
["Skyeway Trail",0.28,50,1,426,496,61.4318,-149.3959,1,68,[1],0,"--"],
["Skyline Trail",1.28,1377,3,220,1649,60.104,-149.4513,0,68,[0],0,"--",2,0,0],
["Stonewall Trail",0.21,17,1,348,377,61.4332,-149.4128,1,68,[1],0,"--"],
["Train Depot Pathway",0.5,17,1,245,262,61.5995,-149.1136,2,68,[2],0,"--"],
["Two Lakes Trail",0.84,125,1,102,218,60.1105,-149.4463,0,68,[0],1,"--"],
["Wilson's Way",0.33,31,1,373,421,61.4297,-149.4094,1,68,[1],0,"--"]
] };
