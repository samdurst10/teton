/* Rhode Island trails, joined and measured from the USGS National Digital Trails data (The National Map, public domain), pulled January 2027.
   Pieces came to USGS from the Forest Service, BLM, National Park Service, Fish and Wildlife Service, and state agencies and trail groups. Climb is from USGS elevation data. Built by a script.
   One line per trail: name, miles one way, feet of climb (-1 when it branches), effort (1 easy to 4 very hard, 0 not rated), lowest and highest feet, start latitude and longitude, county, source,
   places it runs through, flags (1 loop, 2 branches or has gaps, 4 only part on record, 8 shared with motor vehicles), bikes and horses (y, n, - unknown; Forest Service only),
   then if known: which one of that name in the county, surface (1 dirt, 2 improved, 3 paved), trail number, seasons for hiking, biking, and horses.
   Routes are in RI/, one file per quarter degree: [lines as steps of 0.00001 degree, elevations in feet along the way, feet of descent]. */
window.TRAILS = window.TRAILS || {};
TRAILS.RI = {
counties: ["Washington County","Newport County","Kent County"],
places: [["Ninigret National Wildlife Refuge"],["Trustom Pond National Wildlife Refuge"],["Sachuest Point National Wildlife Refuge"],["Arcadia Management Area"]],
cells: {"-287_165":[-71.688,41.36,-71.583,41.397],"-285_165":[-71.244,41.475,-71.238,41.486],"-288_166":[-71.792,41.527,-71.789,41.609],"-286_165":[-71.449,41.45,-71.448,41.453]},
rows: [
["Burlingame Trail",0.19,7,1,60,77,41.3691,-71.6854,0,4,[0],0,"--",0,1,0],
["Charlietown Runway Trail",0.79,0,1,10,19,41.3683,-71.6713,0,4,[0],0,"--",0,3,0],
["Farm Field Loop Trail",0.29,14,1,12,27,41.381,-71.5841,0,4,[1],0,"--",0,1,0],
["Flint Point Loop Trail",1,7,1,10,33,41.4802,-71.2413,1,4,[2],0,"--",0,2,0],
["Foster Cove Loop Trail",0.75,-1,1,3,19,41.3644,-71.6714,0,4,[0],2,"--",0,2,0],
["Grassy Point Cutoff Trail",0.15,1,1,7,9,41.3627,-71.657,0,4,[0],0,"--",0,2,0],
["Grassy Point Trail",0.42,0,1,2,10,41.3643,-71.6553,0,4,[0],0,"--",0,2,0],
["Hilltop Trail",0.38,15,1,118,146,41.3929,-71.6454,0,4,[0],0,"--",0,1,0],
["Lavallee Cross Refuge Trail",1.16,0,1,3,12,41.3651,-71.657,0,4,[0],0,"--",0,1,0],
["Narragansett Trail",0.54,38,1,361,405,41.5269,-71.7921,0,37,[],0,"--"],
["Ocean View Loop Trail",0.67,13,1,17,37,41.4796,-71.2435,1,4,[2],0,"--",0,2,0],
["Ocean View Trail",0.32,-1,1,57,72,41.3657,-71.684,0,4,[0],2,"--",0,2,0],
["Osprey Point Trail",0.69,0,1,6,36,41.3809,-71.5868,0,4,[1],0,"--",0,1,0],
["Otter Point Trail",0.32,0,1,5,20,41.381,-71.5841,0,4,[1],0,"--",0,2,0],
["Pachaug Forest Trail",0.1,0,1,419,436,41.6076,-71.7888,2,37,[3],0,"--"],
["Pettaquamscutt Cove Trail",0.25,0,1,25,34,41.4503,-71.4486,0,4,[],0,"--",0,3,0],
["Price Neck Overlook Trail",0.14,4,1,21,40,41.4761,-71.2412,1,4,[2],0,"--",0,1,0],
["Red Maple Swamp Trail",0.55,15,1,7,29,41.3749,-71.587,0,4,[1],0,"--",0,1,0],
["Tippecansett Trail",0.37,0,1,466,486,41.5663,-71.7907,0,37,[],0,"--"],
["Tippecansett Trail",0.15,19,1,391,416,41.5373,-71.7918,0,37,[],0,"--",2,0,0],
["Toupoyesett Pond Trail",0.2,0,1,57,69,41.3716,-71.6847,0,4,[0],0,"--",0,1,0],
["Watchaug Pond Trail",0.44,13,1,47,72,41.3734,-71.685,0,4,[0],0,"--",0,1,0]
] };
