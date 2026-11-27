import * as T from '../vendor/three.module.min.js';
export const districtRoutes=Object.fromEntries(Object.entries({
 waterfront:[[0,6,35],[-2,5.8,21],[2,5.5,5],[1,6.4,-10],[-2.5,8,-24],[0,10,-35]],
 plaza:[[0,8,30],[-9,8,14],[-12,8,-1],[-8,8,-10],[3,8,-9],[12,8,1],[10,8,18]],
 garden:[[1,7,26],[-1,6,15],[-2,6,2],[0,6,-8],[1,7,-20],[0,9,-30]]
}).map(([name,points])=>[name,new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))]));
