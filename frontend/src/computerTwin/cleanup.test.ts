import {it,expect,vi} from 'vitest';
import {Scene,Mesh,BoxGeometry,MeshBasicMaterial} from 'three';
import {disposeObjects} from './Scene';
it('disposes shared geometry/material once rather than once per mesh',()=>{const scene=new Scene(),geometry=new BoxGeometry(),material=new MeshBasicMaterial(),g=vi.spyOn(geometry,'dispose'),m=vi.spyOn(material,'dispose');scene.add(new Mesh(geometry,material),new Mesh(geometry,material));expect(disposeObjects(scene)).toEqual({geometries:1,materials:1});expect(g).toHaveBeenCalledTimes(1);expect(m).toHaveBeenCalledTimes(1);});
