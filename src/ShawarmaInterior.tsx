import {useEffect,useMemo} from 'react';
import {RoundedBox} from '@react-three/drei';
import {CanvasTexture,Path,RepeatWrapping,Shape,ShapeGeometry,SRGBColorSpace} from 'three';
import {pickupOpening,servingLayout} from './sceneLayout';
import Rotisserie from './Rotisserie';


function tileTexture(){
 const canvas=document.createElement('canvas');
 canvas.width=256;
 canvas.height=192;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#c9beac';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 const tones=['#f4eedf','#eee8da','#f1ebde','#eae4d7'];
 for(let i=0;i<tones.length;i++){
  const x=i%2*128,y=Math.floor(i/2)*96;
  const glaze=ctx.createLinearGradient(x,y,x,y+96);
  glaze.addColorStop(0,'#faf6eb');
  glaze.addColorStop(.12,tones[i]);
  glaze.addColorStop(1,tones[i]);
  ctx.fillStyle=glaze;
  ctx.fillRect(x+1,y+1,126,94);
  ctx.fillStyle='#ffffff32';
  ctx.fillRect(x+3,y+2,122,1);
 }
 const texture=new CanvasTexture(canvas);
 texture.colorSpace=SRGBColorSpace;
 texture.wrapS=texture.wrapT=RepeatWrapping;
 texture.repeat.set(15,4);
 texture.anisotropy=4;
 return texture;
}

function walnutTexture(){
 const canvas=document.createElement('canvas');
 canvas.width=256;canvas.height=128;
 const ctx=canvas.getContext('2d')!;
 const base=ctx.createLinearGradient(0,0,0,128);
 base.addColorStop(0,'#a37b56');base.addColorStop(.52,'#b08963');base.addColorStop(1,'#94704e');
 ctx.fillStyle=base;ctx.fillRect(0,0,256,128);
 // Long low-contrast lines read as wood without texture noise or extra geometry.
 for(let i=0;i<34;i++){
  const y=i*3.9;
  ctx.strokeStyle=i%3===0?'#704c2d20':'#ead0a614';
  ctx.lineWidth=i%4===0?1.5:.6;
  ctx.beginPath();ctx.moveTo(0,y);
  ctx.bezierCurveTo(75,y+Math.sin(i)*3,168,y-Math.cos(i)*2,256,y+Math.sin(i*.7)*2);
  ctx.stroke();
 }
 const texture=new CanvasTexture(canvas);
 texture.colorSpace=SRGBColorSpace;
 texture.wrapS=texture.wrapT=RepeatWrapping;
 texture.repeat.set(3,2);texture.anisotropy=4;
 return texture;
}

function tiledWall(){
 const wall=new Shape();
 wall.moveTo(-11,-.3);
 wall.lineTo(11,-.3);
 wall.lineTo(11,5.7);
 wall.lineTo(-11,5.7);
 wall.closePath();
 const hole=new Path();
 const left=servingLayout.shelfX-pickupOpening.width/2;
 const right=left+pickupOpening.width;
 hole.moveTo(left,pickupOpening.bottom);
 hole.lineTo(left,pickupOpening.top);
 hole.lineTo(right,pickupOpening.top);
 hole.lineTo(right,pickupOpening.bottom);
 hole.closePath();
 wall.holes.push(hole);
 const geometry=new ShapeGeometry(wall);
 const {position,uv}=geometry.attributes;
 for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+11)/22,(position.getY(i)+.3)/6);
 return geometry;
}


type ShawarmaInteriorProps={
 chickenCutKey?:number;
 chickenAvailable?:boolean;
 onChickenPick?:()=>void;
 active?:boolean;
 onSound?:(kind:string)=>void;
};
export default function ShawarmaInterior({chickenCutKey,chickenAvailable=true,onChickenPick,active=true,onSound}:ShawarmaInteriorProps={}){
 const tiles=useMemo(tileTexture,[]);
 const wall=useMemo(tiledWall,[]);
 const walnut=useMemo(walnutTexture,[]);
 useEffect(()=>()=>{tiles.dispose();wall.dispose();walnut.dispose()},[tiles,wall,walnut]);
 return <>
  <mesh position={[0,0,pickupOpening.wallZ]} geometry={wall} receiveShadow>
   <meshStandardMaterial map={tiles} roughness={.76}/>
  </mesh>
  <RoundedBox args={[16.4,.11,7.6]} position={[.2,-.21,-1.5]} radius={.035} smoothness={2} receiveShadow>
   <meshStandardMaterial map={walnut} color="#e4c49b" metalness={0} roughness={.65}/>
  </RoundedBox>
  <mesh position={[.2,-.49,2.26]}>
   <boxGeometry args={[16.34,.48,.05]}/>
   <meshStandardMaterial color="#203d34" metalness={.08} roughness={.66}/>
  </mesh>
  <mesh position={[0,-.76,0]} receiveShadow>
   <boxGeometry args={[200,.15,200]}/>
   <meshStandardMaterial color="#c2b9a3" roughness={.96}/>
  </mesh>
  {/* Forest cabinetry, small brass reveals and a quiet lit cornice give the stall a
      cohesive game environment. All details are static and behind the work area. */}
  <mesh position={[.2,-.282,2.294]}>
   <boxGeometry args={[16.34,.025,.018]}/><meshStandardMaterial color="#c7a773" metalness={.58} roughness={.42}/>
  </mesh>
  {[-6.3,-3.1,.1,3.3,6.5].map(x=><group key={x} position={[x,-.50,2.297]}>
   <RoundedBox args={[3.08,.36,.025]} radius={.025} smoothness={1}>
    <meshStandardMaterial color="#29483b" roughness={.77}/>
   </RoundedBox>
   <mesh position={[0,.095,.025]}>
    <boxGeometry args={[.34,.023,.025]}/><meshStandardMaterial color="#c7a773" metalness={.58} roughness={.42}/>
   </mesh>
  </group>)}
  <mesh position={[0,1.08,pickupOpening.wallZ+.016]}>
   <boxGeometry args={[22,2.74,.026]}/><meshStandardMaterial color="#294539" roughness={.83}/>
  </mesh>
  <mesh position={[0,2.46,pickupOpening.wallZ+.055]}>
   <boxGeometry args={[22,.055,.08]}/><meshStandardMaterial color="#c7a773" metalness={.52} roughness={.47}/>
  </mesh>
  <RoundedBox args={[19.6,.19,.3]} radius={.035} smoothness={1} position={[0,5.25,pickupOpening.wallZ+.12]}>
   <meshStandardMaterial color="#213c32" roughness={.72}/>
  </RoundedBox>
  <mesh position={[0,5.145,pickupOpening.wallZ+.13]}>
   <boxGeometry args={[19.2,.025,.19]}/><meshStandardMaterial color="#ffe5af" emissive="#ffc46e" emissiveIntensity={.65} roughness={.8}/>
  </mesh>
  {[-6.65,5.95].map(x=><group key={x} position={[x,4.60,-4.95]}>
   <mesh position={[0,.55,0]}><cylinderGeometry args={[.018,.018,.8,6]}/><meshStandardMaterial color="#3d4940" roughness={.8}/></mesh>
   <mesh><cylinderGeometry args={[.15,.42,.25,16]}/><meshStandardMaterial color="#d0ae76" metalness={.4} roughness={.48}/></mesh>
   <mesh position={[0,-.132,0]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.35,16]}/><meshStandardMaterial color="#ffe8b5" emissive="#ffd091" emissiveIntensity={.55} roughness={.8}/></mesh>
  </group>)}
  <Rotisserie onSound={onSound} cutKey={chickenCutKey} active={active} available={chickenAvailable} onPick={onChickenPick}/>
 </>;
}
