/* Minnesota trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in MN/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../MN.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.MN = {
counties: ["Lake County","Cook County","Ramsey County","Goodhue County","Hennepin County","Blue Earth County","Chisago County"],
places: [["Tettegouche State Park"],["Split Rock Lighthouse State Park"],["Hidden Falls Reg Park","hidden-falls-reg-park-hennepin-county"],["Superior National Forest"],["Temperance River State Park"],["Barn Bluff Park","barn-bluff-park-goodhue-county"],["Minnehaha Creek / Pkwy","minnehaha-creek-pkwy-hennepin-county"],["Minneopa State Park"],["Gooseberry Falls State Park"],["Cascade River State Park"],["Interstate State Park"],["Judge C. R. Magney State Park"]],
cells: {"-365_189":[-91.252,47.325,-91.181,47.374],"-366_188":[-91.477,47.13,-91.37,47.217],"-364_190":[-90.915,47.546,-90.792,47.596],"-373_179":[-93.224,44.903,-93.189,44.919],"-371_178":[-92.532,44.568,-92.52,44.57],"-377_176":[-94.093,44.133,-94.047,44.155],"-363_190":[-90.535,47.707,-90.523,47.746],"-371_181":[-92.672,45.396,-92.669,45.398],"-361_191":[-90.055,47.82,-90.049,47.824]},
rows: [
["Baptism Trail",3.15,365,2,924,1265,47.3418,-91.2205,0,68,[0],0,"--"],
["Blue Jay Vista Trail",2.45,465,2,924,1395,47.3418,-91.2205,0,68,[0],0,"--"],
["Corundum Mine Site Trail",0.18,89,1,666,771,47.1885,-91.3878,0,68,[1],0,"--"],
["Crystal Bay Point Trail",0.21,101,1,627,747,47.3477,-91.1813,0,68,[0],0,"--"],
["Gitchi-Gami State Trail",6.06,182,2,615,778,47.5962,-90.792,1,68,[],0,"--"],
["Hidden Falls Bluff Trail",0.31,0,1,701,721,44.9067,-93.1907,2,68,[2],0,"--"],
["Hidden Falls Demo Loop",1.25,0,1,695,709,44.9079,-93.1943,2,68,[2],1,"--"],
["Lynx Trail",1.01,11,1,782,804,47.5478,-90.8956,1,68,[3,4],0,"--"],
["Merrill Grade",0.45,26,1,867,901,47.2124,-91.3734,0,68,[1],0,"--"],
["Midland Trail",0.25,31,1,738,791,44.5684,-92.5198,3,68,[5],0,"--"],
["Minnehaha Parkway Regional Trail",0.3,11,1,812,830,44.9172,-93.2235,4,68,[6],0,"--"],
["Minneopa Trail",0.78,1,1,845,861,44.1531,-94.0783,5,68,[7],0,"--"],
["Palisade Head Trail",2.53,329,2,734,1026,47.3384,-91.2169,0,68,[0],0,"--"],
["Prairie Trail",0.55,48,1,909,990,44.5692,-92.521,3,68,[5],0,"--"],
["Quarry Trail",0.52,152,1,714,896,44.5681,-92.5196,3,68,[5],0,"--"],
["River View Trail",0.85,-1,1,604,703,47.1398,-91.4675,0,68,[8],2,"--"],
["Shipwreck Loop",1.48,44,1,834,891,47.2114,-91.3779,0,68,[1],0,"--"],
["South Route Trail",2.78,209,2,788,991,44.1331,-94.0467,5,68,[7],0,"--"],
["Superior Hiking Spur Trail",1.42,358,1,779,1147,47.5476,-90.8951,1,68,[4],0,"--"],
["Superior Hiking Spur Trail",0.49,43,1,640,682,47.1821,-91.4095,0,68,[1],0,"--"],
["Superior Hiking Trail",3.81,-1,2,605,1274,47.7462,-90.5252,1,68,[9,3],2,"--",10,0,0],
["Superior Hiking Trail",0.55,77,1,754,845,47.1434,-91.47,0,68,[8],0,"--",5,0,0],
["Superior Hiking Trail",0.11,77,1,1061,1171,47.3465,-91.2199,0,68,[0],0,"--",6,0,0],
["Swedish Immigrant Spur Trail",0.22,0,1,966,974,45.3977,-92.6722,6,68,[10],0,"--"],
["Tettegouche Park Trail",0.69,45,1,692,734,47.3385,-91.1975,0,68,[0],0,"--"],
["Timberdoodle Trail",0.83,113,1,650,784,47.8197,-90.055,1,68,[11],0,"--"],
["Two Harbors Corridor Trail / Yukon",0.69,64,1,641,706,47.1303,-91.4739,0,68,[8],0,"--"]
] };
