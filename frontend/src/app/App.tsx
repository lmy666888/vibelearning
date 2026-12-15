import {useState} from 'react';
import {RouterProvider} from 'react-router';
import {createRouter} from './router';
import {initialURL} from '../demo/navigation';
/** Router shell. Legacy query links are served by the index route unchanged; see routes/legacy.ts. */
export default function App(){const [router]=useState(()=>{initialURL();return createRouter();});return <RouterProvider router={router}/>;}
