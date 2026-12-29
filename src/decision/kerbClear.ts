import type {Vec2} from '../contracts';
import data from './kerbClear.json';

/**
 * Cars parked at the kerb, and posts (keep-left bollards, lamps, signs), that would stand in the way of a decision route: of
 * the learner's car on its planned way, or of a road user on its path. Each scene's (x, z) of those taken away. Written by
 * `KERB=<route ids or all> npx vitest run tests/unit/kerbClear.test.ts`: run it when a route's way, a road user's path or
 * a scene changes (the drive checks fail until it is).
 * Some are chosen by hand, so keep them: tolworth-route-1 (-242.3, 239.7), beside where the car waits to turn right
 * (passing it left the car too near an oncoming one); birmingham-garretts-green-route-2 (-400.6, 353.8), just past where
 * the car pulls up (it stopped out in the road, a cyclist 0.8 m away); birmingham-south-yardley-route-1 (291.2, -620.3), at the
 * stop line of the Coventry Road lights (the car waited beside it, on the wrong side of the road); cardiff-llanishen-route-3
 * (-112.8, 343.8), opposite Lambourne Crescent (a bus passing the waiting car went through it); bodmin-route-1
 * (-248.5, 111.9) and bodmin-route-3 (-437.8, -789.4), 12 to 15 m before a give way line (still out past it, the car waited astride the middle); enniskillen-route-1
 * (633.4, -311.8), a speed limit sign's post the car's front corner caught on the mini-roundabout, and stood there for good;
 * kirkcaldy-route-1 (-600.6, 550.9) and (-605.8, 552.8), which hid the pedestrian stepping out in Miller Street.
 * Where a parked car a few metres off had the car standing out over the middle at a line, at a pull-up or for someone crossing
 * (25 December 2026): huddersfield-route-1 (79.2, -272.8); birmingham-kingstanding-route-3 (-792.1, -766.5);
 * cambridge-brookmount-court-route-1 (-558.9, -215.4), (-551.8, -228.3); chesterfield-route-2 (141.7, 142), (139.4, 147);
 * norwich-peachman-way-route-1 (161.9, 907.6), (116.2, 940.3); stevenage-route-2 (433, -225.6), (422.2, -228.2), (-492.8, -192.3);
 * heckmondwike-route-1 (321.3, 9.6), (299.8, 13.3); larne-route-1 (-90, -231.4), (-85.1, -241.6); ludlow-route-1 (-412, 90.4);
 * abergavenny-route-1 (146.4, 467.1); ullapool-route-1 (-283.1, 369.7), (-289.4, 349.3), (-293.2, 337.8);
 * newton-abbot-route-1 (17.2, 288.1), (-14.6, -275.7); huntly-route-1 (134.1, -73.2), (129.7, -64.3), (-140.2, -96.4).
 * Beside an island's hatching or a car waiting to turn, which the car went over, or too near, to pass them: exeter-route-1 (152.2, 34.3);
 * wood-green-london-route-1 (415.3, -103.8); erith-london-route-1 (-122.5, 751.5), (-117.6, 753.5).
 * Out round them, the car was asked its question over the middle line or on the line between two lanes: herne-bay-route-2 (-47.7, -305.3),
 * (-26, -303.6), before the parked cars its question is about; stoke-on-trent-newcastle-under-lyme-route-1 (-129.5, 667.6);
 * greenock-route-1 (-2.6, -149.8), (5.9, -157.9); irvine-route-1 (-240.9, 291.1), (-224.6, 300.5), (-219.7, 302.8);
 * maidstone-route-1 (209.7, 292.9).
 * Everyday cars that led the learner went over the middle to pass them, as the question's own car came the other way, and they
 * touched: southall-london-route-1 (114.6, 364), (91.2, 386.3); speke-liverpool-route-1 (372.9, -80.2), (384, -90.2);
 * hinckley-route-1 (193.7, 390.9), (167.1, 401.7), (217.5, 381.5); northampton-route-1 (164.4, 380); bishops-stortford-route-1 (446.9, -485.8);
 * chippenham-route-1 (796.3, 575.5); gateshead-route-1 (256.4, 803.3); enfield-innova-route-3 (1361.3, -1133.1), (1362.3, -1142.8),
 * (1362.9, -1148.7); wellingborough-route-1 (758.1, 205.4), (761.8, 208.7). (tools/centres/narrow_roads.mjs finds such places.) And one that crept by the
 * waiting learner's car, a hand's width off, to pass it: speke-liverpool-route-1 (-454.9, 55.4).
 * On a bus's own side by a junction, so that it stood for cars coming, and the learner behind it: bedford-route-1 (365.4, -478.5), (359.8, -481.2), (354.9, -483.8).
 * Just short of a junction, room for one beside it, so that those going each way and out of the side road all stood for one another, the learner in
 * the queue: wellingborough-route-1 (212.8, 559.4), Shelley Road, and (401.1, -535.2), Windermere Drive.
 * Facing the junction from the right, it looked like the next one coming as the way was clear: livingston-route-1 (161.6, -964.6).
 * Near a pull-up, where the car stood with its front or back out from the kerb because of them (pullUpKerb.test.ts):
 * birmingham-kings-heath-route-1 (220.5, 60.4); tunbridge-wells-route-1 (170.6, 152.2);
 * dunfermline-vine-route-1 (-716.2, 241.4); chelmsford-route-2 (-721.6, -1028.2); telford-route-1 (605.8, 20.8);
 * stevenage-route-2 (412.2, -230.4); birmingham-garretts-green-route-2 (-400.2, 354.7);
 * birmingham-garretts-green-route-4 (-599.7, -325.2); blackburn-with-darwen-route-1 (-137.9, -231.2);
 * erith-london-route-1 (27.9, 247.8); boston-route-1 (309.6, -82.3); goodmayes-london-route-1 (-294.9, 258.7);
 * taunton-route-1 (170, 138.9); irvine-route-1 (-337.5, -11.3), (-339, -6.7), (-340.9, -1.7); larne-route-1 (281.4, -113.6).
 * Parked along the kerb instead, at the second (x, z) of the four, by hand (26 December 2026; tools/looks/questions.cjs --people):
 * between the learner and someone stepping out, blackburn-with-darwen-route-1; a dark car right behind them, scarborough-, ipswich-,
 * newton-abbot-, newport-gwent-, ullapool-, kirkcaldy-, burgess-hill- and newtownards-route-1. Taken away, as at none of four places
 * further along did the traffic get by the learner in every drive: halifax-route-1 (10.5, 66.5), which hid them.
 * Beside or just past where the learner waits for someone crossing, so that it stood out over the middle to pass them (28 December
 * 2026): kirkcaldy-route-1 (-595.5, 548.6); middlesbrough-route-1 (-197.3, -268.5), (-191.1, -252);
 * ludlow-route-1 (214, 370.3), (223.6, 366.9), (241.7, 361.1), (265.7, 355.9); leicester-cannock-street-route-1 (135.4, 234.3), (131.6, 249.9).
 * Right behind them: newton-abbot-route-1 (-64.9, -231.4).
 * Beside which the learner was asked, on the move, over the middle line: banff-route-1 (-382.5, 463.8), (-366.8, 467.9), (-392.7, 460.9); middlesbrough-route-1
 * (-463.2, -247.4), (-181.6, -225.5), (-179.9, -220.6), (-177.1, -200.9); ballater-route-1 (-255.9, -526.6), (-262.8, -519.9), (-247.3, -535.4),
 * (-270.1, -512.3); galashiels-route-1 (89.5, 59.8), (108.7, 72.2); heckmondwike-route-1 (331.6, 7.9), (337.4, 6.8); kirkcaldy-route-1 (-571, 539.2);
 * leicester-cannock-street-route-1 (123.6, 279.8); nuneaton-route-1 (303.9, -214.1), (324, -232.8).
 * The same, the ten furthest over left (28 December 2026): huddersfield-route-2 (480.4, 149.5); southend-on-sea-route-1 (-454.8, -111.2);
 * ipswich-route-1 (-276.7, 109.6), (-282.2, 107.5), (-287.5, 105.8); chelmsford-route-2 (196.3, -22.5); chippenham-route-1 (0.9, -251.7), (-4, -271.7),
 * (-5.1, -276.9), (4.2, -233.4); norris-green-liverpool-route-1 (204.7, 417.5), (201.6, 413.5); barnsley-route-1 (-441.9, -497.4); halifax-route-1
 * (-46.8, 82); ludlow-route-1 (-437.5, 87.5), (-443.5, 86.8); darlington-route-1 (-555.3, -147.4).
 * A garden hedge or wall of the app's own there is cut low: kings-lynn-route-1 (-1027.2, -993.7), before someone at the Tennyson Avenue lights.
 * Behind where the learner waits to turn out of Muir Wood Road, one lane left beside them: the queue behind it stood there, the cars turning
 * in stood for the queue, and the learner for those, 53 s: edinburgh-currie-route-1 (658.5, -246.3), (671.4, -232.5).
 * Where oncoming traffic going out round it met a question's own car, or the learner's: dumbarton-route-1 (-179.1, -548.5);
 * yeovil-route-1 (-229.7, -924.5), on the bend of Higher Eastern Hill;
 * redhill-aerodrome-route-1 (-778.2, -164.4), on Three Arch Road;
 * morden-route-1 (105.4, 307.9), (110.1, 305.8), at the mouth of Hartland Road, where a bus turning in stood for the queue coming out, the learner
 * behind it for 47 s, and (79.9, 281.5), (84.3, 292.4), (86.1, 297.2), just before it (with these left, the jam was there);
 * nottingham-colwick-route-1, all eleven, along Private Road No. 3 (with some of them gone the jam was at the next);
 * crewe-route-1 (-127.8, 271.9), (-127.3, 281.9); enfield-innova-route-1 (579.1, -284.5); larne-route-1 (143.6, -491.5),
 * (158, -500.1), (175.4, -510.3), all on The Roddens, and (-472, 355.5), (-483, 360.4), where a bus stood out;
 * telford-route-1 (-11.5, 14.4), (63.4, 7.3), (75.2, 3.7), (80.4, 2.4), (85.4, 0.7), and (529.5, -273.8), where a queue stood
 * short of it in a question's own car's way. Where it and the learner stood nose to nose, 40 s and more: guildford-route-1
 * (107.1, -245.8), and (-144.2, 147.5), (-151.2, 155.2), (-154.5, 159.1), (-170.6, 176.1), with the cyclist between two queues;
 * for its sets 2 to 6 also (48.4, 183.7), which a bus stood inside of opposite Lock Road, (183.3, 107.6), (190.9, 100.5), (197.1, 92),
 * all on Waterside Road, and (-83.5, 93.1), (-101.3, 106.7) on Old Farm Road;
 * nuneaton-route-1 (164.9, 106.2), (142.5, 89.6), and (549.9, -158.8), (191.6, 102.8), just inside roads the learner meets others at;
 * larne-route-1 (482.4, 52.9), at the mouth of Meetinghouse Street; plymouth-route-1 (-9.6, -384.6), the first of four, where one
 * after another came through and the car ahead of the learner's never had its turn;
 * lowestoft-mobbs-way-route-1 (-982.6, -394.4) to (-936.4, -412.1), just past the end of Wood Lane: one going round them met a question's own car;
 * leicester-wigston-route-1 (-765.5, 949.2), (-745.7, 942.3), just past the end of Sycamore Street: a stream past them held the learner there.
 * Over the middle to pass them, a question's own car stood nose to nose with one turning out of Henlow Road:
 * birmingham-kings-heath-route-1 (289, -251.8), (304.3, -243.3).
 * Out round them, everyday cars stood nose to nose with a question's own car on Main Street, dumbarton-route-1 (-176.3, -574.7),
 * (-172.9, -606.3), or with the learner just before someone steps out in Moss Road, islay-island-route-1 (-80.1, 321.5).
 * Pulling back in from round them, the learner stood askew nose to nose with one held up there, which crept by .24 m off:
 * chelmsford-route-2 (-540.7, -1067.5), (-545.1, -1066.5), and the grey car of its question keeps to its lane there.
 * A row the learner stood a minute behind, one after another coming the other way, as the question was over: middlesbrough-route-1
 * (-520.5, -233), (-526.9, -231.3), (-533, -229.8), (-542.4, -227.7).
 * Past it a row coming up Barpool Road stood nose to nose with a question's own car, the learner behind that, 55 s: nuneaton-route-1 (-211.9, 287.4).
 * Just inside Morfa Bach, where one going in and one coming out could not pass, and Victoria Road stood behind them: rhyl-route-1 (-334.6, -142.1).
 * Out round them a bus met a question's own car on Steventon Road, backed 35 s for it and touched it: ludlow-route-1 (21, 356.3), (20.2, 351.6), (18.4, 338.2).
 * Out round them a question's own car met an everyday one in its lane at a junction's mouth, the learner waiting 52 s for the two: lanark-route-1 (-760.8, -850.8),
 * (-797.4, -830.6), (-908.6, -842.2), at Quarryknowe.
 * On the side the next one would come from, so that the picture showed one coming as the answer was to go:
 * bedford-route-1 (-359.3, 12), (-355.5, 21.5), (-350.1, 35.8), at Manton Lane;
 * bradford-thornbury-route-1 (-535.8, -492.1), at Grenfell Road;
 * cumnock-route-1 (-575.8, -694.1), (-579.9, -691.7), at Holmhead Road;
 * telford-route-1 (588.7, -56.2), behind the learner in Hortonwood 37.
 */
const SCENES=data as unknown as Record<string,([number,number]|[number,number,number,number])[]>;
export const kerbClear=(scene:string):Array<Vec2&{to?:Vec2}>=>(SCENES[scene]??[]).map(([x,z,...to])=>({x,z,...(to.length?{to:{x:to[0]!,z:to[1]!}}:{})}));
