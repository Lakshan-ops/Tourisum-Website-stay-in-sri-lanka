"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group, PCFShadowMap, Vector2 } from "three";

function Composition({ variant }: { variant: number }) {
  const group = useRef<Group>(null);
  const { invalidate, gl } = useThree();
  const points = useMemo(() => [new Vector2(.01,0),new Vector2(.48,0),new Vector2(.77,.12),new Vector2(.93,.48),new Vector2(.88,.85),new Vector2(.61,1.12),new Vector2(.56,1.33),new Vector2(.6,1.38),new Vector2(.61,1.42),new Vector2(.5,1.43),new Vector2(.49,1.27)],[]);
  useEffect(()=>{
    let pointerX=0, pointerY=0;
    const update=()=>{ if(group.current){ const rect=gl.domElement.getBoundingClientRect();const progress=(window.innerHeight/2-rect.top-rect.height/2)/window.innerHeight;group.current.rotation.y=variant*.28+pointerX*.13; group.current.rotation.x=pointerY*.045; group.current.position.y=-.35+Math.max(-.08,Math.min(.08,progress*.15)); invalidate(); } };
    const onMove=(event:PointerEvent)=>{const rect=gl.domElement.getBoundingClientRect(); pointerX=(event.clientX-rect.left)/rect.width-.5;pointerY=(event.clientY-rect.top)/rect.height-.5;update();};
    gl.domElement.addEventListener("pointermove",onMove);
    window.addEventListener("scroll",update,{passive:true}); update();
    return ()=>{gl.domElement.removeEventListener("pointermove",onMove);window.removeEventListener("scroll",update);};
  },[variant,invalidate,gl]);
  return <group ref={group} scale={.8} position={[0,-.35,0]} rotation={[0,variant*.28,0]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.53,0]} receiveShadow><circleGeometry args={[2.3,64]}/><meshStandardMaterial color="#85997a" roughness={1}/></mesh>
    <group position={[0,-1.43,0]} rotation={[-Math.PI/2,0,0]}>{Array.from({length:16},(_,i)=><mesh key={i} position={[0,0,i*.001]}><torusGeometry args={[.5+i*.076,.019,5,72]}/><meshStandardMaterial color={i%2?"#b7ae7c":"#9c9966"} roughness={1}/></mesh>)}</group>
    <group position={[0,-1.37,0]}>
      <mesh castShadow receiveShadow><latheGeometry args={[points,64]}/><meshStandardMaterial color="#b87551" roughness={.92}/></mesh>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,1.418,0]}><torusGeometry args={[.555,.045,12,64]}/><meshStandardMaterial color="#c38c64" roughness={1}/></mesh>
      <mesh position={[0,1.28,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.49,48]}/><meshStandardMaterial color="#4e4c32" roughness={1}/></mesh>
      {[{x:-.2,z:0,angle:-.55,height:2.9},{x:.1,z:-.12,angle:.16,height:3.4},{x:.25,z:.1,angle:.68,height:2.7}].map((branch,index)=><group key={index} position={[branch.x,1.3,branch.z]} rotation={[0,index*.9,branch.angle]}><mesh position={[0,branch.height/2,0]} castShadow><cylinderGeometry args={[.018,.03,branch.height,8]}/><meshStandardMaterial color="#456541" roughness={1}/></mesh>{Array.from({length:7},(_,i)=>{const side=i%2?-1:1;const y=.45+i*.34;return <group key={i} position={[0,y,0]} rotation={[.12,side*.35,side*-.65]}><mesh position={[side*.16,.27,0]} rotation={[.07,0,side*-.2]} scale={[.19,.63,.045]} castShadow><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color={index===1?"#446d42":"#648159"} roughness={.84}/></mesh></group>;})}</group>)}
    </group>
    <mesh position={[1.2,-1.16,.6]} rotation={[.2,0,.1]} castShadow><sphereGeometry args={[.31,24,16]}/><meshStandardMaterial color="#c3aa7e" roughness={1}/></mesh>
  </group>;
}

export default function Scene3D({ variant }: { variant: number }) {
  return <div className="scene-canvas" aria-hidden="true"><Canvas frameloop="demand" dpr={[1,1.4]} shadows={{type:PCFShadowMap}} camera={{position:[0,1.1,6.8],fov:42}} gl={{antialias:true,alpha:true,powerPreference:"low-power"}}><ambientLight intensity={1.8}/><directionalLight position={[-3,6,4]} intensity={3} castShadow shadow-mapSize={[512,512]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}/><directionalLight position={[4,2,-2]} intensity={1} color="#f5d1a0"/><Composition variant={variant}/></Canvas></div>;
}
