/**
 * Reading route 1's road users' paths (scene reading-route-1, metres: x east, z south): lane paths planned on the scene's roads, the pedestrians' straight over the crossings, and the cyclist's the car's own lane eased out round it pulled up at the kerb. Regenerate with the scene's too.
 */
/** Across Basingstoke Road's northbound carriageway at the signal crossing, from the pavement to the central reservation. */
export const CROSSING_PEDESTRIAN:readonly (readonly number[])[]=[[-150.3,17.2],[-147.4,16.2],[-144.5,15.2],[-141.6,14.2],[-138.7,13.2]];
/** South down Basingstoke Road past the end of Hartland Road. */
export const ONCOMING_CAR:readonly (readonly number[])[]=[[-213.8,-345.1],[-213.4,-339.1],[-212.9,-333.2],[-212.4,-327.2],[-212.0,-321.3],[-211.3,-315.5],[-210.2,-309.7],[-209.1,-303.8],[-208.0,-297.9],[-206.8,-292.1],[-205.5,-286.3],[-204.2,-280.5],[-203.7,-277.5],[-202.6,-271.6],[-202.3,-268.5],[-201.9,-262.5],[-201.6,-256.6],[-201.2,-250.6],[-201.1,-244.5],[-201.3,-238.5],[-201.6,-232.6],[-201.8,-226.6],[-202.3,-223.5],[-203.2,-217.6],[-204.2,-211.7]];
/** Over the zebra on Hartland Road, from the north pavement. */
export const HARTLAND_PEDESTRIAN:readonly (readonly number[])[]=[[393.0,-312.5],[393.0,-309.5],[393.0,-306.5],[393.0,-303.5],[393.0,-300.5]];
/** Over the zebra on Northumberland Avenue, from the east pavement. */
export const NORTHUMBERLAND_PEDESTRIAN:readonly (readonly number[])[]=[[543.0,9.5],[539.5,9.2],[536.0,8.9],[532.5,8.6],[529.0,8.3]];
/** Over the signal crossing on Whitley Wood Road, from the car's side. */
export const WHITLEY_PEDESTRIAN:readonly (readonly number[])[]=[[544.3,344.0],[542.7,341.5],[541.0,339.0],[539.4,336.5],[537.7,334.0]];
/** In from Whitley Wood Lane north-west of the roundabout, round past the car's entry, and off by Whitley Wood Lane south. */
export const RING_CAR:readonly (readonly number[])[]=[[205.7,570.2],[209.1,572.7],[212.7,574.6],[216.8,575.8],[222.6,577.1],[227.1,578.3],[230.6,579.5],[233.8,580.0],[236.9,580.0],[239.9,580.3],[243.2,580.9],[245.9,582.2],[249.7,585.9],[251.2,590.2],[252.7,594.4],[252.8,597.9],[252.3,601.5],[251.3,604.6],[252.4,608.3],[253.5,613.7],[254.6,619.1],[255.5,624.5],[256.4,628.0],[257.8,631.3],[259.7,634.2],[262.9,638.5],[266.2,642.8],[269.0,644.9],[272.8,643.4],[277.8,640.4],[282.9,637.4],[287.6,634.0],[292.5,630.7],[297.2,627.1],[301.7,623.2],[306.2,619.3],[310.8,615.6],[315.2,611.6],[319.5,607.5],[323.8,603.4],[323.6,599.7],[321.8,597.4]];
/** North-west along Whitley Wood Lane behind the car, out round it pulled up at the kerb (1.8 m right of its lane), and on. */
export const CYCLIST:readonly (readonly number[])[]=[[99.5,488.3],[94.3,485.4],[89.1,482.4],[83.9,479.5],[78.7,476.5],[73.4,473.5],[70.9,471.9],[65.9,468.6],[60.9,465.3],[55.9,462.0],[50.9,458.7],[45.9,455.1],[41.6,450.9],[37.2,446.8],[32.9,442.6],[28.6,438.5],[24.3,434.3],[20.0,430.2],[18.0,427.7],[14.4,422.8],[12.7,420.3],[9.4,415.4],[6.2,410.3],[2.9,405.3],[1.4,402.6],[-1.8,397.5],[-3.0,394.8],[-4.0,391.9],[-5.1,389.1],[-6.6,386.5],[-9.7,381.3],[-12.7,376.2],[-14.9,374.0],[-17.0,371.7],[-19.8,366.4],[-22.7,361.2],[-25.6,355.9],[-28.6,350.7],[-31.5,345.5],[-34.5,340.3],[-37.5,335.1],[-40.5,330.0],[-42.0,327.3],[-45.2,322.5],[-48.7,317.7],[-52.3,312.8],[-55.8,308.0],[-59.3,303.2],[-62.9,298.3],[-64.7,295.9]];
