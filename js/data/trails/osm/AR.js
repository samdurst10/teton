/* Arkansas trails from OpenStreetMap, inside public parks and not in our other records. Kept apart from the rest because of their license.
   © OpenStreetMap contributors. This file, the routes in AR/, and names.js in this folder are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
   Pulled January 2027, then joined, matched to parks, and measured. Climb is from public elevation data. Same layout as ../AR.js. */
window.OSM_TRAILS = window.OSM_TRAILS || {};
OSM_TRAILS.AR = {
counties: ["Pulaski County","Logan County","Washington County"],
places: [["Pinnacle Mountain State Park"],["Ozark–St. Francis National Forest"],["Devil's Den State Park"]],
cells: {"-370_139":[-92.479,34.835,-92.46,34.846],"-375_140":[-93.667,35.161,-93.6,35.236],"-377_143":[-94.286,35.731,-94.232,35.792],"-378_143":[-94.279,35.755,-94.249,35.782]},
rows: [
["Arboretum Connector",0.61,38,1,265,315,34.8368,-92.4782,0,68,[0],0,"--"],
["Armadillo Run",0.51,264,1,321,593,34.8384,-92.4704,0,68,[0],0,"--"],
["Benefield East Loop",1.01,137,1,2263,2377,35.1648,-93.6026,1,68,[1],1,"--"],
["Bobcat Way",0.67,114,1,390,533,34.845,-92.4748,0,68,[0],1,"--"],
["Butterfield Hiking Trail",11.01,1395,4,910,1776,35.7838,-94.2442,2,68,[1],0,"--",2,0,0],
["Butterfield Hiking Trail",0.84,477,1,968,1458,35.7719,-94.2629,2,68,[1],0,"--",3,0,0],
["Butterfield Hiking Trail",0.15,55,1,990,1053,35.7771,-94.254,2,68,[2],0,"--",4,0,0],
["Butterfield Hiking Trail / Gorley King Trail",1.78,-1,1,973,1463,35.7679,-94.261,2,68,[1,2],2,"--"],
["Butterfield Hiking Trail / Lake Trail",0.48,23,1,997,1034,35.7772,-94.2544,2,68,[2],0,"--"],
["Carnasaw Trail",0.37,267,1,316,593,34.8383,-92.4698,0,68,[0],0,"--"],
["Centipede Trail",0.57,179,1,408,600,34.8429,-92.4686,0,68,[0],0,"--"],
["Chaotic Zone Trail",0.45,271,1,323,600,34.8385,-92.4699,0,68,[0],0,"--"],
["Coachwhip Trail",2.25,172,1,316,461,34.8409,-92.4683,0,68,[0],1,"--"],
["Gorley King Trail",3.72,-1,2,925,1505,35.7568,-94.2699,2,68,[1,2],2,"--"],
["Jackfork Connector",0.4,141,1,276,432,34.8452,-92.4598,0,68,[0],0,"--"],
["Logging Road",0.58,226,1,361,593,34.8399,-92.4786,0,68,[0],0,"--"],
["Middle Mountain Run",0.46,231,1,344,593,34.8392,-92.4703,0,68,[0],0,"--"],
["Moonshiners Cave Trail",0.38,219,1,1305,1537,35.7801,-94.2319,2,68,[1],0,"--"],
["Mount Magazine Trail",9.95,2042,4,941,2559,35.2311,-93.6319,1,68,[1],0,"--",2,0,0],
["Sparky to Orville Trail",0.12,49,1,1218,1282,35.7912,-94.2403,2,68,[2],0,"--"],
["Turkey Tracks Trail",0.45,250,1,337,609,34.8368,-92.4665,0,68,[0],0,"--"],
["Upheaval Trail",0.3,35,1,488,540,34.8419,-92.4634,0,68,[0],0,"--"],
["Vista Point Horse Trail",1.82,-1,1,1010,1475,35.7579,-94.2527,2,68,[1],2,"--"]
] };
