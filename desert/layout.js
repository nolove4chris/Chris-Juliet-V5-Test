'use strict'
// Single 40 x 48 tile design space. Percent coordinates anchor sprite feet.
// Stable instance IDs remain independent of draw order and art variants.
const sandLayout={
 ratio:40/48,
 centers:[[.5,.5],[.5,.84],[.20,.41],[.5,.17],[.80,.42]],
 sprites:['slime','cactus','fox','gold','open','crystal','tent','sign','tablet'],
 objects:[
 ['oasis.camp',6,63,96,12],['oasis.sign',7,43,94,4.8],
 ['oasis.fox',2,20,86,6],['oasis.slime',0,90,78,5.8],
 ['oasis.chest',3,83,78,5],['oasis.west',1,10,74,5],
 ['fork.sign',7,54,61,4.6],['fork.slime',0,46,50,5.5],
 ['canyon.chest',3,10.6,54,5],['canyon.fox',2,32,46,5.3],
 ['canyon.slime',0,11,36,5.1],['canyon.cactus',1,21,22,5],
 ['temple.chest',5,28,13.6,5.5],['temple.tablet',8,56,22,5],
 ['temple.fox',2,75,21,5.4],['temple.slime',0,49,34,5.4],
 ['lake.chest',5,89,30,5],['lake.cactus',1,95,51,4.8],
 ['lake.fox',2,82,61,5.1],['lake.tablet',8,59,45,4.7]
 ]
}
