import {useEffect,useState} from 'react';
import {LessonPlayer} from './player/LessonPlayer';
import {lessonLoaders} from './lessons';
import type {LessonDef} from './player/types';

export default function LessonRoute({id}:{id:string}){
 const [lesson,setLesson]=useState<LessonDef|null>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{let live=true;setLesson(null);lessonLoaders[id]().then(l=>{if(live)setLesson(l);},()=>{if(live)setFailed(true);});return()=>{live=false;};},[id]);
 if(failed)throw new TypeError('lesson module failed to load');
 return lesson?<LessonPlayer key={lesson.id} lesson={lesson}/>:<p role="status" className="m6-page">Loading lesson…</p>;
}
